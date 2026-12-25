import { Guide, Table } from "../Guide";
import { GAP_FAQS, GAP_STEPS } from "../geo";
import { Instructions, Questions } from "../Instructions";
import { seo } from "../seo";

const route = "held-orders-shortage-restock-gap/";
export const metadata = seo(
  route,
  "Held Orders and the Restock Gap | KitPick",
  "Follow three orders through a stock check and calculate how many components to restock after ready orders ship.",
);
export default function Page() {
  return (
    <Guide
      route={route}
      title="Held Orders and the Restock Gap: Reading a Component Shortage Report"
    >
      <p>
        KitPick checks complete orders in the order they first appear. An order
        that cannot be filled from the remaining stock is held as a shortage,
        and a later order can still be ready if the remaining stock covers it.
      </p>
      <h2>Starting stock of three mugs and one filter</h2>
      <Table
        rows={[
          ["Order", "Needs", "Decision", "Stock left"],
          [
            "#2101",
            "2 mugs, 2 filters",
            "Held, short 1 filter",
            "3 mugs, 1 filter",
          ],
          ["#2102", "1 mug, 1 filter", "Ready to Ship", "2 mugs, 0 filters"],
          ["#2103", "2 mugs", "Ready to Ship", "0 mugs, 0 filters"],
        ]}
      />
      <h2>Calculate the gap for each component</h2>
      <p>
        Gap is total component demand minus starting stock. The batch needs five
        mugs and three filters. Subtract three mugs and one filter to get a gap
        of two mugs and two filters. Ready Allocated counts only units reserved
        for complete orders, here three mugs and one filter.
      </p>
      <Instructions
        name="How to clear held orders"
        description={metadata.description}
        steps={GAP_STEPS}
      />
      <Questions items={GAP_FAQS} />
      <p>
        Use the <a href="/kit-bom-csv-template/">inventory CSV template</a> to
        record new stock, then repeat the{" "}
        <a href="/shortage-check-workflow/">shortage check workflow</a>.
      </p>
    </Guide>
  );
}
