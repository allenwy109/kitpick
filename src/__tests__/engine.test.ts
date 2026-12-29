import { expect, it, describe } from "vitest";
import { parseCsv, serializeCsv } from "../lib/csv";
import {
  defaults,
  filterOrders,
  parseBom,
  parseInventory,
  parseShopify,
} from "../lib/parsers";
import { runBatch, units } from "../lib/engine";
import {
  sampleOrders,
  inventoryTemplate,
  bomTemplate,
} from "../lib/sampleData";

const orders = parseShopify(sampleOrders);
const active = filterOrders(orders);
const bom = parseBom(bomTemplate);
const stock = parseInventory(inventoryTemplate);
const batch = runBatch(active, bom, stock);
const lines = (rows: string) =>
  parseShopify("Name,Lineitem sku,Lineitem name,Lineitem quantity\n" + rows);
const kits = (rows: string) =>
  parseBom("Kit SKU,Child SKU,Quantity,Location\n" + rows);
describe("Shopify exports", () => {
  it("handles UTF-8 BOM, delimiters, escaped quotes, blank rows and embedded newlines", () => {
    const expected = [
      ["a", "b", "c"],
      ["a,b", 'c"d', "line\r\nline"],
      ["x", "", ""],
    ];
    expect(
      parseCsv('\uFEFFa,b,c\r\n\r\n"a,b","c""d","line\r\nline"\nx,,'),
    ).toEqual(expected);
    expect(parseCsv(serializeCsv(expected))).toEqual(expected);
    expect(() => parseCsv('"oops')).toThrow(/Unclosed/);
  });
  it("retains first-row details for continuation items and ignores blank items", () => {
    const [o] = parseShopify(
      sampleOrders
        .replace("paid,unfulfilled,", "partially_refunded,fulfilled,2025-02-01")
        .replace("example.com,,", "example.com,Fragile,"),
    );
    expect(o.items.map((i) => i.sku)).toEqual([
      "KIT-DELUXE-GIFT",
      "TEA-JAS-50",
    ]);
    expect(o).toMatchObject({
      isCancelled: true,
      isRefunded: true,
      isFulfilled: true,
      shippingName: "Quinn Park",
      shippingAddress1: "1001 Maple St",
      shippingCity: "Portland",
      shippingProvince: "OR",
      shippingZip: "97205",
      shippingCountry: "US",
      createdAt: "2026-04-14",
      email: "1001@example.com",
      notes: "Fragile",
    });
    expect(filterOrders([o])).toHaveLength(0);
    expect(
      filterOrders([o], {
        excludeCancelled: false,
        excludeRefunded: false,
        excludeFulfilled: false,
      }),
    ).toHaveLength(0);
  });
  it("filters each status independently", () => {
    expect(orders).toHaveLength(8);
    expect(active.map((o) => o.number)).toEqual([
      "#1001",
      "#1002",
      "#1003",
      "#1004",
      "#1005",
    ]);
    for (const [i, f] of Object.keys(defaults).entries()) {
      const included = filterOrders(orders, { ...defaults, [f]: false });
      expect(included).toEqual([...active, orders[i + 5]]);
    }
    expect(
      parseShopify(
        sampleOrders.replace(
          "voided,unfulfilled,2026-04-15",
          "payment voided,unfulfilled,",
        ),
      )[5].isCancelled,
    ).toBe(true);
  });
  it("reports missing columns or missing SKU instead of silently ignoring demand", () => {
    expect(() => parseShopify("Name\n1")).toThrow(/column/);
    expect(() => lines("1,,Missing,1")).toThrow(/SKU/);
  });
});
describe("component expansion", () => {
  it("multiplies nested quantities, merges shared leaf demand and sorts bins naturally with empty last", () => {
    const b = kits("A,B,2,\nB,X,3,R10\nB,Y,1,R2\nC,X,1,R10\nC,A2,1,R2");
    const x = runBatch(
      lines("1,a,First,2\n1,C,Other,2\n2,x,Single,1\n3,Z,Loose,4"),
      b,
    );
    expect(x.orders[0].tree[0].children[0].children[0].qty).toBe(12);
    expect(x.all.map((p) => [p.sku, p.bin, p.qty, p.orderCount])).toEqual([
      ["A2", "R2", 2, 1],
      ["Y", "R2", 4, 1],
      ["X", "R10", 15, 2],
      ["Z", "", 4, 1],
    ]);
    expect(x.orders[0].status).toBe("Unchecked");
    expect(x.shortages).toEqual([]);
  });
  it("reads aliases and aggregates normalized duplicate inventory rows", () => {
    expect(
      parseInventory("SKU,Available,Bin\n abc ,1.5,R1\nABC,2,R2").get("ABC"),
    ).toEqual({ sku: "abc", qty: 3.5, bin: "R1", name: "" });
    expect(
      parseBom(
        "bundle_sku,component_sku,qty,component_name,bin_location\nA,X,1,Mug,A1",
      ).get("A")?.[0],
    ).toMatchObject({ name: "Mug", bin: "A1" });
  });
  it.each(["0", "-1", "NaN", "Infinity", "", "1a"])(
    "rejects invalid BOM quantity %s",
    (q) => {
      expect(() => kits("A,B," + q)).toThrow(/quantity/);
    },
  );
  it("reports direct and indirect cycle paths with case-insensitive matching", () => {
    expect(() => kits("A,a,1")).toThrow("Cycle detected in BOM: A -> A");
    expect(() => kits("ROOT,A,1\nA,B,1\nB,C,2\nC,a,1")).toThrow(
      "Cycle detected in BOM: A -> B -> C -> A",
    );
  });
  it("flags unknown stock and bundle-like names even when in stock", () => {
    const o = lines("1,Z,Loose,1\n2,P,Gift combo,1\n3,KIT-X,Travel,1");
    expect(runBatch(o).warnings).toEqual(["P", "KIT-X"]);
    expect(
      runBatch(o, new Map(), parseInventory("SKU,Stock\nP,5\nKIT-X,1"))
        .warnings,
    ).toEqual(["Z", "P", "KIT-X"]);
    expect(batch.warnings).toEqual(["BOX-TASTER"]);
  });
});
describe("whole-order reservations", () => {
  it("does not reserve anything from a held order and reports exact global deficits", () => {
    expect(batch.orders.map((o) => o.status)).toEqual([
      "Ready to Ship",
      "Held (Shortage)",
      "Ready to Ship",
      "Ready to Ship",
      "Ready to Ship",
    ]);
    expect(batch.orders[1].missing.map((m) => [m.sku, m.qty])).toEqual([
      ["FILTER-V60-100", 1],
      ["MUG-CERAMIC-WHT", 1],
    ]);
    expect(batch.shortages).toEqual([
      {
        componentSku: "FILTER-V60-100",
        componentName: "Paper filters (100)",
        binLocation: "B-10",
        totalRequired: 7,
        onHand: 4,
        shortageGap: 3,
        readyAllocated: 3,
        affectedOrders: ["#1002"],
      },
      {
        componentSku: "MUG-CERAMIC-WHT",
        componentName: "White ceramic mug",
        binLocation: "C-01",
        totalRequired: 8,
        onHand: 4,
        shortageGap: 4,
        readyAllocated: 4,
        affectedOrders: ["#1002"],
      },
    ]);
    expect(units(batch.ready)).toBe(15);
    expect(units(batch.all)).toBe(29);
    expect(stock.get("MUG-CERAMIC-WHT")?.qty).toBe(4);
  });
  it("checks demand across all lines before committing even available components", () => {
    const x = runBatch(
      lines("A,S,Single,2\nA,S,Single,2\nA,T,Tea,3\nB,T,Tea,3\nC,S,Single,3"),
      new Map(),
      parseInventory("SKU,On Hand\ns,3\nt,3"),
    );
    expect(x.orders.map((o) => o.missing.length)).toEqual([1, 0, 0]);
    expect(x.orders[0].missing[0].qty).toBe(1);
    expect(x.shortages.find((s) => s.componentSku === "t")).toMatchObject({
      shortageGap: 3,
      affectedOrders: ["A"],
      readyAllocated: 3,
    });
  });
});

describe("partial refunds", () => {
  const parse = (rows:string) => parseShopify("Name,Lineitem sku,Lineitem name,Lineitem quantity,Financial Status,Lineitem net quantity\n#1,A,Tea,2,partially_refunded,"+rows);
  it("uses net units once and drops fully returned lines", () => {
    const result=filterOrders(parse("1\n#1,A,Tea,3,,0"));
    expect(result[0].items.map(i=>i.qty)).toEqual([1]);
    expect(filterOrders(result)).toEqual(result);
    expect(filterOrders(parse("0"))).toHaveLength(0);
  });
  it("holds the entire order until all quantities are confirmed", () => {
    const input=parse("1\n#1,B,Tea,2,,");
    expect(filterOrders(input,{...defaults,excludeRefunded:false})).toHaveLength(0);
    input[0].items[1].net=1;
    expect(filterOrders(input)[0].items.map(i=>i.qty)).toEqual([1,1]);
  });
  it.each(["-1","3","1.5","NaN"])("rejects invalid net %s", value=>expect(()=>parse(value)).toThrow(/net quantity/));
});
