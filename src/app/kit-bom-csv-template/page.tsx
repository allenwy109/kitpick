import { Guide, Table } from "../Guide";
import { seo } from "../seo";
import { parseCsv } from "../../lib/csv";
import { bomTemplate, inventoryTemplate } from "../../lib/sampleData";
import Downloads from "./Downloads";
const route = "kit-bom-csv-template/";
export const metadata = seo(
  route,
  "Kit BOM and Inventory CSV Templates | KitPick",
  "Download sample bill of materials and on-hand stock CSVs with nested kits, component quantities and bin locations.",
);
export default function Page() {
  return (
    <Guide route={route} title="Kit BOM and inventory CSV templates">
      <p>
        Start with two matching files for a coffee and tea shop. Replace the
        example rows with your own SKUs and save each sheet as a UTF-8 CSV.
      </p>
      <Downloads />
      <h2>Bundle bill of materials (BOM)</h2>
      <p>
        Use one row per component per kit. Repeat the bundle SKU on every row.
        Enter a positive quantity per single kit. Component Name and Bin /
        Location are optional.
      </p>
      <Table rows={parseCsv(bomTemplate) as [string[], ...string[][]]} />
      <p>
        Kit SKU and Child SKU work as aliases for Bundle SKU and Component SKU.
        Quantity also works for Qty. Headers ignore case, spaces, underscores,
        slashes and hyphens. Bin and Location both work for Bin / Location.
      </p>
      <h2>How nested kits work</h2>
      <p>
        The deluxe gift contains one pour-over set and two bags of coffee. For
        two gifts, pick two drippers, two packs of filters, two mugs and four
        bags. The set itself stays off the pick list. If the set also contains
        the deluxe gift, expansion would repeat forever. KitPick reports the
        cycle path so you can remove the incorrect row.
      </p>
      <h2>Inventory snapshot</h2>
      <p>
        Include every physical SKU. Component SKU (or SKU) and On-Hand Qty (On
        Hand, Stock, Available or Qty) are required. Use zero or a positive
        number. Bin / Location is optional and overrides the BOM location when
        provided.
      </p>
      <Table rows={parseCsv(inventoryTemplate) as [string[], ...string[][]]} />
      <p>
        SKU matching ignores case and outer spaces. Duplicate stock rows add
        together and use the first available bin. Consolidate stock into one
        pick location per SKU for an accurate route. A missing SKU has zero
        available units during a stock check.
      </p>
    </Guide>
  );
}
