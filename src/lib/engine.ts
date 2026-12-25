import {
  key,
  type Bom,
  type Inventory,
  type Item,
  type Order,
} from "./parsers";
export type Tree = Item & { children: Tree[] };
export type Pick = Item & { orderCount: number };
export type Shortage = {
  componentSku: string;
  componentName: string;
  binLocation: string;
  totalRequired: number;
  onHand: number;
  shortageGap: number;
  readyAllocated: number;
  affectedOrders: string[];
};
const natural = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
export const compareBin = (a: Item, b: Item) =>
  Number(!a.bin) - Number(!b.bin) ||
  natural.compare(a.bin, b.bin) ||
  natural.compare(a.sku, b.sku);
const round = (n: number) => Number(n.toPrecision(15));
export const units = (items: Item[]) =>
  round(items.reduce((sum, x) => sum + x.qty, 0));
export function runBatch(
  active: Order[],
  bom: Bom = new Map(),
  inventory?: Inventory,
) {
  const warnings = new Set<string>(),
    reserved = new Map<string, number>();
  const all = new Map<string, Pick>(),
    ready = new Map<string, Pick>();
  const catalog = new Map<string, Item>();
  for (const list of bom.values())
    for (const c of list) catalog.set(key(c.sku), c);
  function add(table: Map<string, Pick>, k: string, item: Item) {
    const prev = table.get(k);
    if (prev) {
      prev.qty = round(prev.qty + item.qty);
      prev.orderCount++;
    } else table.set(k, { ...item, orderCount: 1 });
  }
  const affected = new Map<string, string[]>();
  const orders = active.map((order) => {
    const required = new Map<string, Item>();
    function expand(item: Item, factor: number): Tree {
      const k = key(item.sku),
        qty = round(item.qty * factor),
        children = bom.get(k);
      if (children)
        return { ...item, qty, children: children.map((c) => expand(c, qty)) };
      const meta = catalog.get(k),
        stock = inventory?.get(k);
      const leaf = {
        sku: meta?.sku || stock?.sku || item.sku,
        name: item.name || meta?.name || stock?.name || "",
        bin: stock?.bin || item.bin || meta?.bin || "",
        qty,
      };
      const previous = required.get(k);
      if (previous) previous.qty = round(previous.qty + qty);
      else required.set(k, { ...leaf });
      return { ...leaf, children: [] };
    }
    const tree = order.items.map((item) => {
      const k = key(item.sku);
      if (
        !bom.has(k) &&
        (/kit|bundle|pack|set|box|combo/i.test(k + " " + item.name) ||
          (inventory && !inventory.has(k) && !catalog.has(k)))
      )
        warnings.add(item.sku);
      return expand(item, 1);
    });
    const missing: Item[] = [];
    for (const [k, item] of required) {
      add(all, k, item);
      const deficit = round(
        round((reserved.get(k) || 0) + item.qty) -
          (inventory?.get(k)?.qty || 0),
      );
      if (inventory && deficit > 0) missing.push({ ...item, qty: deficit });
    }
    if (missing.length)
      for (const k of required.keys()) {
        if (!affected.has(k)) affected.set(k, []);
        affected.get(k)!.push(order.number);
      }
    // Commit only after checking the entire order.
    if (!missing.length)
      for (const [k, item] of required) {
        add(ready, k, item);
        reserved.set(k, round((reserved.get(k) || 0) + item.qty));
      }
    return {
      ...order,
      tree,
      missing,
      required,
      status: !inventory
        ? ("Unchecked" as const)
        : missing.length
          ? ("Held (Shortage)" as const)
          : ("Ready to Ship" as const),
    };
  });
  const shortages: Shortage[] = [];
  if (inventory)
    for (const [k, item] of all) {
      const onHand = inventory.get(k)?.qty || 0;
      if (item.qty > onHand)
        shortages.push({
          componentSku: item.sku,
          componentName: item.name,
          binLocation: item.bin,
          totalRequired: item.qty,
          onHand,
          shortageGap: round(item.qty - onHand),
          readyAllocated: reserved.get(k) || 0,
          affectedOrders: affected.get(k) ?? [],
        });
    }
  return {
    orders,
    shortages,
    all: [...all.values()].sort(compareBin),
    ready: [...ready.values()].sort(compareBin),
    warnings: [...warnings],
  };
}
export type Batch = ReturnType<typeof runBatch>;
