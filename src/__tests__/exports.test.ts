import { it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import { parseCsv, sanitizeCsvCell } from "../lib/csv";
import { pickCsv, pickPdf, shortageCsv, slipsPdf } from "../lib/exporters";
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
