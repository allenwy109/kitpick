import WalkthroughPlayer from "./WalkthroughPlayer";
import Workbench from "./Workbench";
import {
  HOME_FAQS,
  HOME_HOWTO_STEPS,
  JsonLd,
  SITE_URL,
  softwareApplicationJsonLd,
} from "./geo";
import { Instructions, Questions } from "./Instructions";
import { seo } from "./seo";
export const metadata = seo(
  "",
  "Shopify Bundle Pick List Generator | KitPick",
  "Expand Shopify bundles, check inventory and print batch pick lists and packing slips locally in your browser.",
);
const walkthrough = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: "What do you pick when a Shopify order is a bundle?",
  description: [
    "Open KitPick and load the sample orders, bundle file, and inventory.",
    "KitPick expands each bundle into the parts you pull from the shelf.",
    "A bundle inside another bundle gets expanded too.",
    "With inventory loaded, orders that stock can fill show as ready to ship.",
    "Orders that run short are held, and the shortage tab lists what to restock.",
    "Download the batch pick list, and print packing slips for the same orders.",
    "The files stay in your browser.",
    "Try it at kitpick.aiotfy.com.",
  ].join(" "),
  thumbnailUrl: SITE_URL + "yt-walkthrough-poster.webp",
  uploadDate: "2026-12-27",
  duration: "PT33S",
  embedUrl: "https://www.youtube-nocookie.com/embed/RTwlSjgWZP8",
};

export default function Home() {
  return (
    <>
      <Workbench />
      <JsonLd data={softwareApplicationJsonLd()} />
      <section className="wrap pb-14" aria-label="KitPick help">
        <div className="resources">
          <section className="card grid items-center justify-center gap-6 p-5 md:grid-cols-[minmax(0,65ch)_288px] md:gap-10 md:p-8">
            <div>
              <h2>{walkthrough.name}</h2>
              <p>{walkthrough.description}</p>
            </div>
            <WalkthroughPlayer
              title={walkthrough.name}
              embedUrl={walkthrough.embedUrl}
            />
            <JsonLd data={walkthrough} />
          </section>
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
