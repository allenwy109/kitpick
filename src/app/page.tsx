import Workbench from "./Workbench";
import {
  HOME_FAQS,
  HOME_HOWTO_STEPS,
  JsonLd,
  softwareApplicationJsonLd,
} from "./geo";
import { Instructions, Questions } from "./Instructions";
import { seo } from "./seo";
export const metadata = seo(
  "",
  "Shopify Bundle Pick List Generator | KitPick",
  "Expand Shopify bundles, check inventory and print batch pick lists and packing slips locally in your browser.",
);
export default function Home() {
  return (
    <>
      <Workbench />
      <JsonLd data={softwareApplicationJsonLd()} />
      <section className="wrap pb-14" aria-label="KitPick help">
        <div className="resources">
          <Instructions
            name="How KitPick works"
            description={metadata.description}
            steps={HOME_HOWTO_STEPS}
          />
          <section>
            <h2>Fulfillment guides</h2>
            <div className="guide-links">
              <a href="/shopify-bundle-pick-list/">Shopify bundle pick list</a>
              <a href="/kit-bom-csv-template/">
                Kit BOM and inventory CSV templates
              </a>
              <a href="/shortage-check-workflow/">Shortage check workflow</a>
              <a href="/nested-bundle-bom-expansion/">
                Nested bundle BOM expansion
              </a>
              <a href="/shopify-order-export-continuation-rows/">
                Shopify continuation rows
              </a>
              <a href="/held-orders-shortage-restock-gap/">
                Held orders and restock gap
              </a>
            </div>
          </section>
          <Questions items={HOME_FAQS} />
        </div>
      </section>
    </>
  );
}
