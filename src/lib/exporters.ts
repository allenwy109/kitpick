import { cleanText, serializeCsv } from "./csv";
import {
  units,
  type Batch,
  type Pick,
  type Shortage,
  type Tree,
} from "./engine";
import type { PDFPage, PDFFont } from "pdf-lib";
export const limit = 25;
export function pickCsv(rows: Pick[], scope: string) {
  return serializeCsv([
    [
      "Bin / Location",
      "Component SKU",
      "Component Name",
      "Total Pick Qty",
      "Order Count",
      "Scope",
    ],
    ...rows.map((r) => [r.bin, r.sku, r.name, r.qty, r.orderCount, scope]),
  ]);
}
export function shortageCsv(rows: Shortage[]) {
  return serializeCsv([
    [
      "Component SKU",
      "Component Name",
      "Bin / Location",
      "Total Required",
      "On-Hand Qty",
      "Shortage Gap",
      "Affected Orders",
    ],
    ...rows.map((r) => [
      r.componentSku,
      r.componentName,
      r.binLocation,
      r.totalRequired,
      r.onHand,
      r.shortageGap,
      r.affectedOrders.join(", "),
    ]),
  ]);
}
export function download(filename: string, data: string | Uint8Array) {
  const url = URL.createObjectURL(
    new Blob([typeof data === "string" ? data : new Uint8Array(data)], {
      type:
        typeof data === "string" ? "text/csv;charset=utf-8" : "application/pdf",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
async function printer() {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create(),
    regular = await doc.embedFont(StandardFonts.Helvetica),
    bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const supported = new Set(regular.getCharacterSet());
  // Browser canvas preserves names outside the standard PDF fonts' character set.
  const canvas =
    typeof document === "undefined" ? null : document.createElement("canvas");
  const context = canvas?.getContext("2d");
  const pending: Promise<void>[] = [];
  async function finish() {
    await Promise.all(pending);
    return doc.save();
  }
  const safe = (s: string) => cleanText(s).replace(/[\r\n\t]/g, " ");
  const native = (s: string) =>
    Array.from(s).every((c) => supported.has(c.codePointAt(0)!));
  const face = (font: PDFFont, size: number) =>
    (font === bold ? "700 " : "400 ") +
    size * 4 +
    'px "Inter Variable",sans-serif';
  const fallback = (s: string) =>
    Array.from(s, (c) => (native(c) ? c : "?")).join("");
  function widthOf(s: string, font: PDFFont, size: number) {
    if (native(s)) return font.widthOfTextAtSize(s, size);
    if (!context) return font.widthOfTextAtSize(fallback(s), size);
    context.font = face(font, size);
    return context.measureText(s).width / 4;
  }
  let page: PDFPage;
  function text(
    s: string | number,
    x: number,
    y: number,
    size = 10,
    font: PDFFont = regular,
  ) {
    const label = safe(String(s));
    if (native(label) || !canvas || !context) {
      page.drawText(fallback(label), { x, y, size, font });
      return;
    }
    const target = page;
    canvas.width = Math.ceil(widthOf(label, font, size) * 4) + 8;
    canvas.height = size * 6;
    context.font = face(font, size);
    context.fillText(label, 4, size * 4.5);
    const width = canvas.width / 4,
      height = canvas.height / 4;
    pending.push(
      doc
        .embedPng(canvas.toDataURL())
        .then((img) =>
          target.drawImage(img, {
            x: x - 1,
            y: y - size * 0.375,
            width,
            height,
          }),
        ),
    );
  }
  function wrap(s: string, width: number, font = regular) {
    const lines: string[] = [];
    let line = "";
    for (const c of safe(s)) {
      if (widthOf(line + c, font, 10) > width) {
        lines.push(line);
        line = "";
      }
      line += c;
    }
    return [...lines, line];
  }
  function start(title: string) {
    page = doc.addPage([612, 792]);
    text("KitPick", 36, 744, 20, bold);
    text(title, 148, 745, 16, bold);
    page.drawRectangle({
      x: 36,
      y: 730,
      width: 540,
      height: 2,
      color: rgb(0.85, 0.47, 0.02),
    });
    text("kitpick.aiotfy.com", 36, 24, 9);
    text("Page " + doc.getPageCount(), 515, 24, 9);
  }
  function band(y: number) {
    page.drawRectangle({
      x: 36,
      y: y - 6,
      width: 540,
      height: 21,
      color: rgb(0.96, 0.96, 0.95),
    });
  }
  function box(y: number) {
    page.drawRectangle({
      x: 42,
      y: y - 1,
      width: 10,
      height: 10,
      borderWidth: 1,
      borderColor: rgb(0.2, 0.2, 0.2),
    });
  }
  return { finish, text, start, band, box, bold, wrap };
}
export async function pickPdf(rows: Pick[], scope: string, count: number) {
  const { finish, text, start, band, box, bold, wrap } = await printer();
  let y = 0;
  function header() {
    start("Batch pick list");
    text(
      scope +
        "   /   " +
        new Date().toISOString().slice(0, 10) +
        "   /   " +
        count +
        " orders   /   " +
        rows.length +
        " SKUs   /   " +
        units(rows) +
        " units",
      36,
      706,
    );
    band(676);
    [
      "Bin / Location",
      "Component SKU",
      "Component name",
      "Qty",
      "Orders",
    ].forEach((s, i) => text(s, [62, 153, 306, 467, 531][i], 676, 10, bold));
    y = 648;
  }
  header();
  for (const r of rows) {
    const cols = [
      wrap(r.bin, 83),
      wrap(r.sku, 145),
      wrap(r.name, 151),
      wrap(String(r.qty), 56),
      wrap(String(r.orderCount), 42),
    ];
    const height = Math.max(...cols.map((c) => c.length));
    if (y - height * 13 < 40 && y < 648) header();
    for (let i = 0; i < height; i++) {
      if (y < 50) header();
      if (!i) box(y);
      cols.forEach((lines, j) =>
        text(lines[i] || "", [62, 153, 306, 467, 531][j], y),
      );
      y -= 13;
    }
    y -= 12;
  }
  return finish();
}
export async function slipsPdf(orders: Batch["orders"]) {
  const { finish, text, start, band, bold, wrap } = await printer();
  for (const o of orders) {
    let y = 0;
    function header(continued = false) {
      start("Packing slip" + (continued ? " (continued)" : ""));
      band(704);
      text(o.number + "   /   " + o.createdAt.slice(0, 10), 42, 704, 10, bold);
      text(
        o.missing.length
          ? "HELD - SHORTAGE"
          : o.status === "Unchecked"
            ? "STOCK UNCHECKED"
            : "READY TO SHIP",
        427,
        704,
        10,
        bold,
      );
      y = 675;
    }
    header();
    function line(s: string, x = 36, strong = false) {
      const font = strong ? bold : undefined;
      for (const part of wrap(s, 575 - x, font)) {
        if (y < 51) header(true);
        text(part, x, y, 10, font);
        y -= 15;
      }
    }
    line(o.shippingName, 36, true);
    line(
      [
        o.shippingAddress1,
        o.shippingAddress2,
        o.shippingCity,
        o.shippingProvince,
        o.shippingZip,
        o.shippingCountry,
      ]
        .filter(Boolean)
        .join(", "),
    );
    y -= 12;
    function item(t: Tree, depth: number) {
      const x = 36 + Math.min(depth, 12) * 18;
      if (t.children.length) {
        if (y < 86) header(true);
        line(
          t.name +
            " (" +
            t.sku +
            ") x " +
            t.qty +
            " -> Physical component breakdown",
          x,
          true,
        );
        t.children.forEach((c) => item(c, depth + 1));
      } else
        line(
          t.sku +
            "   /   " +
            t.name +
            "   /   Bin: " +
            (t.bin || "-") +
            "   /   Qty: " +
            t.qty,
          x,
        );
    }
    for (const root of o.tree) {
      item(root, 0);
      y -= 10;
    }
    if (o.missing.length)
      line(
        "Missing: " + o.missing.map((m) => m.sku + " x " + m.qty).join(", "),
        36,
        true,
      );
  }
  return finish();
}
