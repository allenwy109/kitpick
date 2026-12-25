import Workbench from "./Workbench";
import { seo } from "./seo";
export const metadata = seo(
  "",
  "Shopify Bundle Pick List Generator | KitPick",
  "Expand Shopify bundles, check inventory and print batch pick lists and packing slips locally in your browser.",
);
export default function Home() {
  return <Workbench />;
}
