import { plural } from "../lib/format";
import { it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import { parseCsv, sanitizeCsvCell } from "../lib/csv";
import {
  pickCsv,
  pickPdf,
  shortageCsv,
  slipsPdf,
  wrapText,
} from "../lib/exporters";
import {
  filterOrders,
  parseShopify,
  parseBom,
  parseInventory,
} from "../lib/parsers";
import { runBatch } from "../lib/engine";
import {
  sampleOrders,
  bomTemplate,
  inventoryTemplate,
} from "../lib/sampleData";
const batch = runBatch(
  filterOrders(parseShopify(sampleOrders)),
  parseBom(bomTemplate),
  parseInventory(inventoryTemplate),
);
it.each(["=", "+", "-", "@", "\t", "\r", "\n"])(
  "neutralizes %j with and without whitespace in both CSV exports",
  (prefix) => {
    for (const start of ["", "  ", "\t", " \u00a0"]) {
      const value = start + prefix + 'SUM("a,b")';
      const safe = "'" + value;
      const picks = pickCsv(
        [{ sku: value, bin: value, name: value, qty: 12.5, orderCount: 5 }],
        value,
      );
      expect(parseCsv(picks)[1]).toEqual([safe, safe, safe, "12.5", "5", safe]);
      const shortages = shortageCsv([
        {
          componentSku: value,
          componentName: value,
          binLocation: value,
          totalRequired: 5,
          onHand: 0,
          shortageGap: 5,
          readyAllocated: 0,
          affectedOrders: [value],
        },
      ]);
      expect(parseCsv(shortages)[1]).toEqual([
        safe,
        safe,
        safe,
        "5",
        "0",
        "5",
        safe,
      ]);
    }
  },
);
it("sanitizes negative and positive numbers correctly and replaces disallowed punctuation", () => {
  expect(
    [0, 5, 12.5, -10, "  +1+1", "a\u2013b\u2014c"].map(sanitizeCsvCell),
  ).toEqual(["0", "5", "12.5", "'-10", "'  +1+1", "a-b-c"]);
});
async function pages(bytes: Uint8Array) {
  expect(bytes.length).toBeGreaterThan(1000);
  expect(Buffer.from(bytes.slice(0, 5)).toString()).toBe("%PDF-");
  return (await PDFDocument.load(bytes)).getPageCount();
}
it("creates a printable multi-page pick list", async () => {
  const rows = Array.from({ length: 120 }, (_, i) => ({
    ...batch.ready[0],
    sku: "S" + i,
    name: "A long component name with accents: café",
  }));
  expect(await pages(await pickPdf(rows, "Ready to Ship", 4))).toBeGreaterThan(
    3,
  );
});
it("starts a new slip per order and paginates long item lists", async () => {
  expect(await pages(await slipsPdf(batch.orders))).toBe(5);
  const [o, ...rest] = batch.orders;
  expect(
    await pages(
      await slipsPdf([{ ...o, tree: Array(40).fill(o.tree[0]) }, ...rest]),
    ),
  ).toBeGreaterThan(6);
});
it("formats singular, zero, plural and irregular counts", () => {
  expect(plural(1, "order")).toBe("1 order");
  expect(plural(0, "unit")).toBe("0 units");
  expect(plural(2, "SKU")).toBe("2 SKUs");
  expect(plural(3, "box", "boxes")).toBe("3 boxes");
});
it("wraps at spaces, between CJK characters and inside oversized tokens only", () => {
  const measure = (s: string) => s.length;
  expect(wrapText("Café kit Composant A 组件", 14, measure)).toEqual([
    "Café kit",
    "Composant A 组件",
  ]);
  expect(wrapText("日本茶组件", 3, measure)).toEqual(["日本茶", "组件"]);
  expect(wrapText("a abcdef", 4, measure)).toEqual(["a", "abcd", "ef"]);
  expect(wrapText("a   b", 5, measure)).toEqual(["a   b"]);
});
it("exports non-WinAnsi text safely without a browser canvas", async () => {
  const row = { ...batch.ready[0], name: "Composant A 组件 日本茶" };
  expect(await pages(await pickPdf([row], "Ready", 1))).toBe(1);
  const order = { ...batch.orders[0], shippingName: "Zoë Müller 陈小明" };
  expect(await pages(await slipsPdf([order]))).toBe(1);
});
