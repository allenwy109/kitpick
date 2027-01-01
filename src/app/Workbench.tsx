"use client";
import {hqEvent} from "../app/HqControls";
import { useEffect, useMemo, useState, useRef } from "react";
import {
  FlaskConical,
  LockKeyhole,
  Upload,
  ShoppingBag,
  Boxes,
  Warehouse,
  FileCheck2,
  SlidersHorizontal,
  ClipboardList,
  PackageCheck,
  PackageX,
  Box,
  TriangleAlert,
  FileText,
  Download,
  ChevronRight,
  ArrowUpDown,
  PackageOpen,
  Layers,
  Check,
} from "lucide-react";
import {
  parseShopify,
  parseBom,
  parseInventory,
  defaults,
  filterOrders,
} from "../lib/parsers";
import { runBatch, units, compareBin, type Tree } from "../lib/engine";
import {
  download,
  limit,
  pickCsv,
  pickPdf,
  shortageCsv,
  slipsPdf,
} from "../lib/exporters";
import { samples } from "../lib/sampleData";
import { plural } from "../lib/format";
import {useAccess} from "../app/BillingAccount";
import ScrollTable from "./ScrollTable";
import Illustration from "./Illustration";

const files = [
  {
    title: "Shopify Orders",
    hint: "orders_export.csv",
    icon: ShoppingBag,
    tag: "Required",
  },
  {
    title: "Bundle / Kit BOM",
    hint: "Bundle SKU, Component SKU, Qty",
    icon: Boxes,
    tag: "Required for kits",
  },
  {
    title: "Inventory",
    hint: "Component SKU, On-Hand Qty",
    icon: Warehouse,
    tag: "Optional",
  },
];
const tabs = [
  "Batch Pick List",
  "Orders & Packing Slips",
  "Shortage & Restock",
];
const filters = [
  "excludeCancelled",
  "excludeRefunded",
  "excludeFulfilled",
] as const;
type Source = { name: string; content: string };
function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(Error("Could not read " + file.name));
    reader.readAsText(file);
  });
}
function parse(files: (Source | null)[]) {
  const errors = ["", "", ""];
  function load<T>(i: number, parser: (s: string) => T) {
    const file = files[i];
    if (file)
      try {
        const data = parser(file.content);
        if (
          Array.isArray(data) ? !data.length : data instanceof Map && !data.size
        )
          throw Error("No usable records");
        return data;
      } catch (e) {
        errors[i] = (e as Error).message;
      }
  }
  return {
    orders: load(0, parseShopify) ?? [],
    bom: load(1, parseBom),
    inventory: load(2, parseInventory),
    errors,
  };
}
function Breakdown({ items }: { items: Tree[] }) {
  return (
    <ul>
      {items.map((t, i) => (
        <li key={i}>
          {!!t.children.length && <span className="chip">Bundle</span>} {t.name}{" "}
          <code>{t.sku}</code> {t.bin && " / " + t.bin} <b>x {t.qty}</b>
          {!!t.children.length && <Breakdown items={t.children} />}
        </li>
      ))}
    </ul>
  );
}
export default function Workbench() {
  const [sources, setSources] = useState<(Source | null)[]>([null, null, null]);
  const [filter, setFilter] = useState(defaults),
    [tab, setTab] = useState(0),
    [scope, setScope] = useState(0),
    [status, setStatus] = useState(0);
  const [sort, setSort] = useState({ column: 0, dir: 1 }),
    [drag, setDrag] = useState(-1);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const uploads = useRef(new WeakSet<Source>());
  const versions = useRef([0, 0, 0]);
  const { orders, bom, inventory, errors } = useMemo(
    () => parse(sources),
    [sources],
  );
  const [confirmed, setConfirmed] = useState<Record<string,string>>({});
  const active = useMemo(() => filterOrders(orders.map(o => ({
    ...o, items:o.items.map((item,i) => {
      const raw = confirmed[JSON.stringify([o.number,i])];
      return raw && /^\d+$/.test(raw) ? {...item, net:Number(raw)} : item;
    })
  })), filter), [orders, filter, confirmed]);
  const batch = useMemo(
    () => runBatch(active, bom, inventory),
    [active, bom, inventory],
  );
  const counts = [
    orders.length,
    bom ? [...bom.values()].flat().length : 0,
    inventory?.size || 0,
  ];
  const held = batch.orders.filter((o) => o.missing.length).length;
  const ready = active.length - held;
  const readyOnly = !!inventory && !scope;
  const scopeName = readyOnly ? "Ready to Ship" : "All Active";
  const picks = readyOnly ? batch.ready : batch.all;
  const sorted = (rows: typeof picks) =>
    [...rows].sort(
      (a, b) =>
        sort.dir *
        (sort.column
          ? a.sku.localeCompare(b.sku, "en", { numeric: true })
          : compareBin(a, b)),
    );
  const shown = sorted(picks);
  const visible = (o: (typeof batch.orders)[number]) =>
    !inventory ||
    !status ||
    (status === 1 ? !o.missing.length : !!o.missing.length);
  const selected = batch.orders.filter(visible);
  const metrics = [
    ["Active Orders", active.length, ClipboardList],
    ["Ready to Ship", inventory ? ready : "-", PackageCheck],
    ["Held (Shortage)", inventory ? held : "-", PackageX],
    ["Total Pick Units", units(picks), Box],
    [
      "Short Component SKUs",
      inventory ? batch.shortages.length : "-",
      TriangleAlert,
    ],
  ] as const;
  const blocked = errors.some(Boolean);
  const included = useMemo(() => new Set(active.map(order => order.number)), [active]);
  const previewed = useRef(new WeakSet<typeof sources>());
  useEffect(() => {
    sources.forEach((source,i) => {
      if (source && uploads.current.delete(source) && !errors[i]) hqEvent("import");
    });
    if (blocked || !active.length || previewed.current.has(sources)) return;
    previewed.current.add(sources);
    hqEvent("result");
  }, [sources, errors, blocked, active.length]);
  function update(i: number, value: Source | null) {
    versions.current[i]++;
    if (i === 0) setConfirmed({});
    setSources((prev) => prev.map((x, j) => (i === j ? value : x)));
    setError("");
    setScope(0);
    setStatus(0);
  }
  async function upload(i: number, file?: File) {
    if (!file) return;
    const v = ++versions.current[i];
    try {
      const content = await readFile(file);
      if (v === versions.current[i]) {
        const source = {name:file.name,content};
        uploads.current.add(source);
        update(i,source);
      }
    } catch (e) {
      if (v === versions.current[i]) {
        update(i, null);
        setError((e as Error).message);
      }
    }
  }
  function sample() { hqEvent('sample');
    samples.forEach((content, i) =>
      update(i, {
        name: ["orders_export.csv", "kit_bom.csv", "inventory.csv"][i],
        content,
      }),
    );
    setFilter(defaults);
    setTab(0);
    setSort({ column: 0, dir: 1 });
  }
  const access = useAccess(sources);
  const capped = !access && active.length > limit;
  const exported = useMemo(
    () => (capped ? runBatch(active.slice(0, limit), bom, inventory) : batch),
    [active, capped, bom, inventory, batch],
  );
  const exportPicks = sorted(readyOnly ? exported.ready : exported.all);
  const exportOrders = exported.orders.filter(visible);
  const emptyExport = ![exportPicks, exportOrders, exported.shortages][tab]
    .length;
  async function save(pdf: boolean) {
    setBusy(true);
    setError("");
    try {
      if (access && active.length > limit && !(await access.verify()))
        throw Error("Access expired. Review your purchases.");
      if (tab === 2)
        download("kitpick-shortage-list.csv", shortageCsv(exported.shortages));
      else if (tab === 1)
        download("kitpick-packing-slips.pdf", await slipsPdf(exportOrders));
      else if (pdf)
        download(
          "kitpick-batch-pick-list.pdf",
          await pickPdf(
            exportPicks,
            scopeName,
            exported.orders.filter((o) => !readyOnly || !o.missing.length)
              .length,
          ),
        );
      else
        download(
          "kitpick-batch-pick-list.csv",
          pickCsv(exportPicks, scopeName),
        );
      hqEvent('export');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="wrap pb-14">
      <section className="hero">
        <div>
          <h1>Bundle Pick List Generator</h1>
          <p>
            Turn Shopify orders into component pick lists, packing slips, and
            shortage reports.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mt-5">
            <button className="primary" onClick={sample}>
              <FlaskConical />
              Load Sample Dataset
            </button>
            <span className="local">
              <LockKeyhole />
              Zero-Upload: 100% Local Browser Processing
            </span>
          </div>
        </div>
        <Illustration />
      </section>
      <section className="grid md:grid-cols-3 gap-4">
        {files.map(({ title, icon: Icon, hint, tag }, i) => (
          <div
            key={title}
            className={"card upload " + (drag === i ? "drag" : "")}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(i);
            }}
            onDragLeave={() => setDrag(-1)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(-1);
              upload(i, e.dataTransfer.files[0]);
            }}
          >
            <div className="flex items-center gap-2">
              <span className="tile">
                <Icon />
              </span>
              <h2>{title}</h2>
              {sources[i] ? (
                <button className="clear" onClick={() => update(i, null)}>
                  Clear
                </button>
              ) : (
                <span
                  className="tag"
                  title={
                    [
                      "Shopify order export",
                      "Required to expand bundles into components",
                      "Enables Ready to Ship and Held shortage checks",
                    ][i]
                  }
                >
                  {tag}
                </span>
              )}
            </div>
            <label className={"drop " + (counts[i] ? "loaded" : "")}>
              <input
                type="file"
                aria-label={title}
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(e) => {
                  upload(i, e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {sources[i] ? (
                <>
                  <FileCheck2 />
                  <strong>
                    {errors[i]
                      ? "Invalid file"
                      : plural(counts[i], ["order", "component", "SKU"][i])}
                  </strong>
                  <small>{sources[i].name}</small>
                </>
              ) : (
                <>
                  <Upload />
                  <strong>
                    Drop CSV or <u>browse</u>
                  </strong>
                  <small>{hint}</small>
                </>
              )}
            </label>
          </div>
        ))}
      </section>
      <section className="card filters">
        <b className="flex items-center gap-2">
          <SlidersHorizontal />
          Order Filters
        </b>
        {filters.map((f, i) => (
          <label key={f}>
            <input
              type="checkbox"
              checked={filter[f]}
              onChange={() => setFilter({ ...filter, [f]: !filter[f] })}
            />
            <span>
              <Check />
            </span>
            Exclude {f==="excludeRefunded"?"fully refunded":f.slice(7)}{" "}
            <small>
              {filter[f]
                ? orders.filter(
                    (o) => [o.isCancelled, /^refunded$/i.test(o.financialStatus), o.isFulfilled][i],
                  ).length
                : 0}
            </small>
          </label>
        ))}
      </section>
      {errors.map(
        (e, i) =>
          e && (
            <p role="alert" className="alert red" key={i}>
              {files[i].title}: {e}. Replace or clear this file to continue.
            </p>
          ),
      )}
      {!blocked && orders.length>0 && <details>
        <summary>Order review: {orders.length-active.length} excluded once</summary>
        <p>Partially refunded orders are held until every line has a remaining quantity. Import Lineitem net quantity or enter whole units below, including 0 for returned lines. Confirmed net units pass the refund filter. Only mapped kits expand into components.</p>
        {orders.map(o=><div key={o.number}>
          <strong>{o.number}: {included.has(o.number)?"Included":"Excluded"}</strong>
          <p>{[o.isCancelled?"Cancelled":"",o.isRefunded?o.financialStatus:"",o.isFulfilled?"Already fulfilled":""].filter(Boolean).join(" / ")}</p>
          {o.items.map((item,i)=>{
            const components=bom?.get(item.sku.trim().toUpperCase())
            const id=JSON.stringify([o.number,i])
            if (/^partially[ _-]refunded$/i.test(o.financialStatus)) return <p key={i}>
              {item.sku} x {item.qty} · {item.net !== undefined ? "Remaining: "+item.net :
                <label>Remaining units <input type="number" min={0} max={item.qty} step={1}
                  value={confirmed[id]??""} onChange={e=>setConfirmed({...confirmed,[id]:e.target.value})}/></label>}
            </p>
            return <p key={i}>{item.sku} x {item.qty}: {components?components.map(c=>c.sku+" x "+Number((c.qty*item.qty).toPrecision(15))).join(", "):batch.warnings.includes(item.sku)?"Unmapped, counted as a single SKU":"Individual item"}</p>
          })}
        </div>)}
      </details>}
      {!!batch.warnings.length && !blocked && (
        <p className="alert">
          <TriangleAlert />
          <span>
            <b>Unmapped SKUs:</b> {batch.warnings.join(", ")}. Counted as single
            items. Check for missing bundle mappings before picking.
          </span>
        </p>
      )}
      <section className="card metrics" aria-live="polite">
        {metrics.map(([title, n, Icon], i) => (
          <div key={title}>
            <span>
              <Icon />
              {title}
            </span>
            <strong
              className={inventory && n && (i === 2 || i === 4) ? "danger" : ""}
            >
              {blocked ? "-" : n}
            </strong>
          </div>
        ))}
      </section>
      <section className="card workspace">
        <div className="tabs">
          {tabs.map((name, i) => {
            const Icon = [ClipboardList, Layers, TriangleAlert][i];
            return (
              <button
                key={name}
                aria-pressed={tab === i}
                className={tab === i ? "active" : ""}
                onClick={() => setTab(i)}
              >
                <Icon />
                {name}
              </button>
            );
          })}
        </div>
        {capped && (
          <p className="alert" style={{ display: "block" }}>
            Free exports include the first 25 active orders, then apply your
            selected scope. Previews include all {active.length}. Pro offers
            unlimited batch exports. <a href="/pricing/">Pricing</a> /{" "}
            <a href="mailto:kitpick@aiotfy.com">kitpick@aiotfy.com</a>
          </p>
        )}
        <div className="toolbar">
          {tab !== 2 ? (
            <div className="segment">
              {(tab
                ? ["All", "Ready to Ship", "Held Shortage"]
                : ["Ready to Ship", "All Active"]
              ).map((name, i) => (
                <button
                  key={name}
                  disabled={!inventory && (tab ? i > 0 : i === 0)}
                  aria-pressed={
                    (tab ? (inventory ? status : 0) : readyOnly ? 0 : 1) === i
                  }
                  onClick={() => (tab ? setStatus(i) : setScope(i))}
                >
                  {name}
                </button>
              ))}
            </div>
          ) : (
            <b>Restock requirements</b>
          )}
          <div className="flex gap-2 flex-wrap">
            {tab !== 2 && (
              <button
                className="primary"
                disabled={busy || blocked || emptyExport}
                onClick={() => save(true)}
              >
                <FileText />
                Download {tab ? "Packing Slips" : "Pick List"} PDF
              </button>
            )}
            {tab !== 1 && (
              <button
                disabled={busy || blocked || emptyExport}
                onClick={() => save(false)}
              >
                <Download />
                Download {tab ? "Shortage" : "Pick List"} CSV
              </button>
            )}
          </div>
        </div>
        {error && (
          <p className="alert red" role="alert">
            {error}
          </p>
        )}
        {!blocked && !!active.length && inventory && !tab && (
          <p className="mx-5 mb-4 text-sm">
            Ready: {plural(ready, "order")} /{" "}
            {plural(units(batch.ready), "unit")}
            &nbsp; | &nbsp; All active: {plural(active.length, "order")} /{" "}
            {plural(units(batch.all), "unit")}
          </p>
        )}
        {!blocked &&
          !!active.length &&
          (tab === 0 ? (
            <ScrollTable>
              <table>
                <thead>
                  <tr>
                    {["Bin / Location", "Component SKU"].map((s, i) => (
                      <th key={s}>
                        <button
                          onClick={() =>
                            setSort({
                              column: i,
                              dir: sort.column === i ? -sort.dir : 1,
                            })
                          }
                        >
                          {s}
                          <ArrowUpDown />
                        </button>
                      </th>
                    ))}
                    <th>Component Name</th>
                    <th>Total Pick Qty</th>
                    <th>Order Count</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((p) => (
                    <tr key={p.sku}>
                      <td>{p.bin || "-"}</td>
                      <td>
                        <code>{p.sku}</code>
                      </td>
                      <td>{p.name}</td>
                      <td>
                        <b>{p.qty}</b>
                      </td>
                      <td>{p.orderCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollTable>
          ) : tab === 1 ? (
            selected.map((o) => (
              <details key={o.number} className="order">
                <summary>
                  <ChevronRight />
                  <b>{o.number}</b> {o.shippingName}{" "}
                  <span
                    className={
                      "chip ml-auto " + (o.missing.length ? "red" : "")
                    }
                  >
                    {o.status}
                  </span>
                </summary>
                <Breakdown items={o.tree} />
                {!!o.missing.length && (
                  <p className="danger">
                    Missing:{" "}
                    {o.missing.map((m) => m.sku + " x " + m.qty).join(", ")}
                  </p>
                )}
              </details>
            ))
          ) : (
            !!inventory &&
            !!batch.shortages.length && (
              <ScrollTable>
                <table>
                  <thead>
                    <tr>
                      {[
                        "Component SKU",
                        "Name",
                        "Bin",
                        "Required",
                        "On hand",
                        "Gap",
                        "Allocated",
                        "Affected orders",
                      ].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {batch.shortages.map((s) => (
                      <tr key={s.componentSku}>
                        <td>
                          <code>{s.componentSku}</code>
                        </td>
                        <td>{s.componentName}</td>
                        <td>{s.binLocation}</td>
                        <td>{s.totalRequired}</td>
                        <td>{s.onHand}</td>
                        <td>
                          <span className="chip red">{s.shortageGap}</span>
                        </td>
                        <td>{s.readyAllocated}</td>
                        <td>{s.affectedOrders.join(", ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ScrollTable>
            )
          ))}
        {(blocked || ![picks, selected, batch.shortages][tab].length) && (
          <div className="empty">
            <PackageOpen />
            <h2>
              {blocked
                ? "Resolve the CSV errors above"
                : !orders.length
                  ? [
                      "Your pick list will appear here",
                      "No orders loaded",
                      "Check stock before shipping",
                    ][tab]
                  : !active.length
                    ? "All orders excluded"
                    : tab === 2
                      ? inventory
                        ? "No shortages"
                        : "Inventory required"
                      : "No matching orders"}
            </h2>
            {!blocked &&
              (!orders.length ? (
                <p>
                  Upload your Shopify orders or{" "}
                  <button onClick={sample}>load the sample dataset</button> to
                  get started.
                </p>
              ) : tab === 2 && !inventory ? (
                <p>Add inventory to compare demand with on-hand stock.</p>
              ) : null)}
          </div>
        )}
      </section>
    </main>
  );
}
