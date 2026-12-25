import { Guide, Table } from "../Guide";
import { BOM_FAQS, BOM_STEPS } from "../geo";
import { Instructions, Questions } from "../Instructions";
import { seo } from "../seo";

const route = "nested-bundle-bom-expansion/";
export const metadata = seo(
  route,
  "Nested Bundle BOM Expansion and Cycle Checks | KitPick",
  "Trace a nested coffee gift through a kit BOM, calculate physical pick quantities and find the row that creates a cycle.",
);
export default function Page() {
  return (
    <Guide
      route={route}
      title="Nested Bundles in a Kit BOM: How Component Quantities Expand and How Cycles Are Caught"
    >
      <p>
        KitPick expands nested kits into physical components. A kit inside
        another kit stays off the pick list, and its components are counted
        instead. If kits contain each other, KitPick reports the cycle path so
        you can remove the incorrect row.
      </p>
      <h2>One deluxe gift in five BOM rows</h2>
      <Table
        rows={[
          ["Bundle SKU", "Component SKU", "Qty"],
          ["KIT-DELUXE-GIFT", "KIT-POUROVER-SET", "1"],
          ["KIT-DELUXE-GIFT", "BEAN-ETH-250", "2"],
          ["KIT-POUROVER-SET", "DRIP-V60", "1"],
          ["KIT-POUROVER-SET", "FILTER-V60-100", "1"],
          ["KIT-POUROVER-SET", "MUG-CERAMIC-WHT", "1"],
        ]}
      />
      <h2>Pick list for two gifts</h2>
      <p>
        Two deluxe gifts need two drippers, two packs of filters, two mugs and
        four bags of coffee. Multiply the two gifts by one set per gift and one
        mug per set to get two mugs. Coffee goes directly into each gift, so
        multiply two gifts by two bags.
      </p>
      <Instructions
        name="How to check a nested BOM"
        steps={BOM_STEPS}
        description={metadata.description}
      />
      <Questions items={BOM_FAQS} />
      <p>
        Start with the <a href="/kit-bom-csv-template/">kit BOM CSV template</a>{" "}
        and follow the{" "}
        <a href="/shopify-bundle-pick-list/">Shopify bundle pick list guide</a>{" "}
        to print the batch.
      </p>
    </Guide>
  );
}
