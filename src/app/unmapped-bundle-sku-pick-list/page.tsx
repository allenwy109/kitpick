import { Guide, Table } from "../Guide";
import { UNMAPPED_FAQS, UNMAPPED_STEPS } from "../geo";
import { Instructions, Questions } from "../Instructions";
import { seo } from "../seo";

const route = "unmapped-bundle-sku-pick-list/";
export const metadata = seo(
  route,
  "Unmapped Bundle SKUs on a Shopify Pick List | KitPick",
  "Learn why an unmapped Shopify bundle SKU prints as a single item on a pick list and how to fix BOM headers, SKU spelling and missing component rows in KitPick.",
);

export default function Page() {
  return (
    <Guide
      route={route}
      title="Unmapped Bundle SKUs on a Shopify Pick List: What Happens and How to Fix Them"
    >
      <p>An unmapped bundle SKU in KitPick is treated as a single physical product, counted one-for-one per unit sold instead of expanding into components. Before printing pick lists, check the unmapped SKU warning banner, add one BOM row per component under that Bundle SKU, and reload the BOM CSV.</p>
      <h2>Common unmapped SKU issues and fixes</h2>
      <Table
        rows={[
          ["Symptom", "Likely cause", "What to check or fix"],
          [
            "Bundle SKU prints as one physical item instead of components",
            "SKU is missing from the Bundle / Kit BOM CSV",
            "Add one BOM row per component under that exact Bundle SKU and reload the BOM file",
          ],
          [
            "BOM row exists but the kit still shows as unmapped",
            "Typo, extra hyphen or underscore differs between Shopify Lineitem sku and Bundle SKU",
            "Compare both codes character by character (case and outer spaces are already ignored)",
          ],
          [
            "BOM upload throws a Missing column error",
            "Header names do not match accepted Bundle SKU, Component SKU or Qty aliases",
            "Use Bundle SKU (or Kit SKU), Component SKU (or Child SKU) and Qty (or Quantity) in row one",
          ],
          [
            "Pre-packed box appears in unmapped warnings",
            "Item is picked as a single unit with no BOM recipe",
            "Leave it unmapped if pickers grab the pre-packed box directly, and keep its stock in the Inventory CSV",
          ],
        ]}
      />
      <Instructions
        name="How to resolve unmapped bundle SKUs"
        description={metadata.description}
        steps={UNMAPPED_STEPS}
      />
      <Questions items={UNMAPPED_FAQS} />
      <p>
        Test this behavior without uploading store files: open the workbench and
        click <a href="/">Load Sample Dataset</a> to see how{" "}
        <code>BOX-TASTER</code> is flagged alongside expanded kits. You can also
        review the{" "}
        <a href="/kit-bom-csv-template/">kit BOM CSV template</a>,{" "}
        <a href="/nested-bundle-bom-expansion/">nested bundle BOM expansion</a>{" "}
        and the{" "}
        <a href="/shopify-bundle-pick-list/">Shopify bundle pick list guide</a>.
      </p>
    </Guide>
  );
}
