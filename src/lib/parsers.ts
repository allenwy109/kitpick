import { parseCsv } from "./csv";
export const key = (sku: string) => sku.trim().toUpperCase();
const header = (s: string) => s.toLowerCase().replace(/[\s_/-]/g, "");
function records(input: string) {
  const [head, ...rows] = parseCsv(input);
  if (!head) throw Error("Empty CSV");
  const headers = head.map(header);
  function column(label: string, ...aliases: string[]) {
    const i = headers.findIndex((h) =>
      [label, ...aliases].map(header).includes(h),
    );
    if (i < 0) throw Error("Missing column: " + label);
    return i;
  }
  return {
    rows,
    column,
    optional: (...names: string[]) =>
      headers.findIndex((h) => names.map(header).includes(h)),
  };
}
function quantity(raw: string, idx: number, stock = false) {
  const n = Number(raw);
  if (!raw || !Number.isFinite(n) || n < 0 || (!stock && !n))
    throw Error("Invalid quantity at record " + (idx + 2));
  return n;
}
export type Item = { sku: string; name: string; qty: number; net?: number; bin: string };
export type Order = {
  number: string;
  financialStatus: string;
  fulfillmentStatus: string;
  cancelledAt: string;
  shippingName: string;
  shippingAddress1: string;
  shippingAddress2: string;
  shippingCity: string;
  shippingProvince: string;
  shippingZip: string;
  shippingCountry: string;
  createdAt: string;
  email: string;
  notes: string;
  isCancelled: boolean;
  isRefunded: boolean;
  isFulfilled: boolean;
  items: Item[];
};
export const defaults = {
  excludeCancelled: true,
  excludeRefunded: true,
  excludeFulfilled: true,
};
export function filterOrders(orders: Order[], filters = defaults) {
  return orders.flatMap(o => {
    if (!/^partially[ _-]refunded$/i.test(o.financialStatus)) return [o];
    // Never infer which units were returned from the order status.
    if (o.items.some(({net, qty}) => net === undefined || !Number.isSafeInteger(net) || net < 0 || net > qty)) return [];
    const items = o.items.filter(item => item.net! > 0).map(item => ({...item, qty:item.net!}));
    return items.length ? [{...o, items, isRefunded:false}] : [];
  }).filter(
    (o) =>
      !(
        (filters.excludeCancelled && o.isCancelled) ||
        (filters.excludeRefunded && o.isRefunded) ||
        (filters.excludeFulfilled && o.isFulfilled)
      ),
  );
}
export function parseShopify(input: string) {
  const { rows, column, optional } = records(input);
  const id = column("Name"),
    q = column("Lineitem quantity"),
    s = column("Lineitem sku"),
    n = column("Lineitem name");
  const orders = new Map<string, Order>();
  rows.forEach((row, i) => {
    const get = (index: number) => row[index]?.trim() || "";
    const val = (label: string) => get(optional(label));
    const number = get(id),
      sku = get(s),
      name = get(n),
      raw = get(q);
    if (!number && !sku && !name && !raw) return;
    if (!number) throw Error("Missing order number at record " + (i + 2));
    // All continuation items belong to the first row's order record.
    if (!orders.has(number)) {
      const financialStatus = val("Financial Status"),
        fulfillmentStatus = val("Fulfillment Status"),
        cancelledAt = val("Cancelled at");
      orders.set(number, {
        number,
        financialStatus,
        fulfillmentStatus,
        cancelledAt,
        shippingName: val("Shipping Name"),
        shippingAddress1: val("Shipping Address1"),
        shippingAddress2: val("Shipping Address2"),
        shippingCity: val("Shipping City"),
        shippingProvince: val("Shipping Province"),
        shippingZip: val("Shipping Zip"),
        shippingCountry: val("Shipping Country"),
        createdAt: val("Created at"),
        email: val("Email"),
        notes: val("Notes"),
        isCancelled: !!cancelledAt || /voided/i.test(financialStatus),
        isRefunded: /^(partially[ _-])?refunded$/i.test(financialStatus),
        isFulfilled: /^fulfilled$/i.test(fulfillmentStatus),
        items: [],
      });
    }
    if (!sku && !name && !raw) return;
    if (!sku)
      throw Error(
        "Missing line item SKU for " + number + " at record " + (i + 2),
      );
    const order = orders.get(number)!;
    const item: Item = { sku, name, qty: quantity(raw, i), bin: "" };
    const net = val("Lineitem net quantity");
    if (net && /^partially[ _-]refunded$/i.test(order.financialStatus)) {
      if (!/^\d+$/.test(net) || !Number.isSafeInteger(+net) || +net > item.qty)
        throw Error("Invalid net quantity at record " + (i + 2));
      item.net = +net;
    }
    order.items.push(item);
  });
  return [...orders.values()].filter((o) => o.items.length);
}
export type Bom = Map<string, Item[]>;
export type Inventory = Map<string, Item>;
function componentFile(input: string, stock: boolean) {
  const { rows, column, optional } = records(input);
  const s = column("Component SKU", stock ? "SKU" : "Child SKU"),
    q = stock
      ? column("On-Hand Qty", "On Hand", "Stock", "Available", "qty")
      : column("Qty", "Quantity");
  const b = optional("Bin / Location", "Bin", "Location"),
    n = optional("Component Name");
  const items = rows.map((row, i) => {
    const sku = row[s]?.trim();
    if (!sku) throw Error("Missing component SKU at record " + (i + 2));
    return {
      sku,
      qty: quantity(row[q]?.trim(), i, stock),
      bin: row[b]?.trim() || "",
      name: row[n]?.trim() || "",
    };
  });
  return { items, rows, column };
}
export function parseInventory(input: string): Inventory {
  const result: Inventory = new Map();
  for (const item of componentFile(input, true).items) {
    const k = key(item.sku),
      prev = result.get(k);
    if (prev) {
      prev.qty += item.qty;
      prev.bin ||= item.bin;
    } else result.set(k, item);
  }
  return result;
}
export function parseBom(input: string): Bom {
  const { items, rows, column } = componentFile(input, false);
  const p = column("Bundle SKU", "Kit SKU"),
    bom: Bom = new Map();
  items.forEach((item, i) => {
    const parent = key(rows[i][p] || "");
    if (!parent) throw Error("Missing bundle SKU at record " + (i + 2));
    if (!bom.has(parent)) bom.set(parent, []);
    bom.get(parent)!.push(item);
  });
  const done = new Set<string>(),
    path: string[] = [];
  function visit(k: string) {
    if (done.has(k)) return;
    const index = path.indexOf(k);
    if (index >= 0)
      throw Error(
        "Cycle detected in BOM: " + [...path.slice(index), k].join(" -> "),
      );
    path.push(k);
    for (const child of bom.get(k) ?? []) visit(key(child.sku));
    path.pop();
    done.add(k);
  }
  for (const k of bom.keys()) visit(k);
  return bom;
}
