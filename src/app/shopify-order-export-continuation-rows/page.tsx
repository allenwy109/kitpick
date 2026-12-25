import { Guide, Table } from "../Guide";
import { ROW_FAQS, ROW_STEPS } from "../geo";
import { Instructions, Questions } from "../Instructions";
import { seo } from "../seo";

const route = "shopify-order-export-continuation-rows/";
export const metadata = seo(
  route,
  "Shopify Order Export Continuation Rows | KitPick",
  "Keep Shopify line items in order, interpret blank status cells and check cancelled, refunded and fulfilled orders before picking.",
);
export default function Page() {
  return (
    <Guide
      route={route}
      title="Shopify Order Export Continuation Rows: Why Row Order Matters for Bundle Pick Lists"
    >
      <p>
        In a Shopify orders export, rows with the same Name belong to one order.
        Later rows can leave status and address cells blank, and those blanks
        inherit the order status. Keep the original row order when you import.
      </p>
      <h2>How status fields affect the batch</h2>
      <Table
        rows={[
          ["Situation", "What KitPick does"],
          [
            "Blank status on a continuation row",
            "Inherits the status of the same order",
          ],
          [
            "Rows sorted before import, blank row first",
            "The inherited status can be lost",
          ],
          [
            "Cancelled at has a timestamp",
            "The whole order counts as cancelled",
          ],
          ["Financial Status is voided", "Counts as cancelled"],
          [
            "Refunded or partially_refunded",
            "Shares the refund filter; review partial refunds manually",
          ],
          ["Fulfillment Status is fulfilled", "Left out by default"],
        ]}
      />
      <Instructions
        name="How to check the export before picking"
        description={metadata.description}
        steps={ROW_STEPS}
      />
      <Questions items={ROW_FAQS} />
      <p>
        Review the{" "}
        <a href="/shopify-bundle-pick-list/">Shopify column mapping</a> before
        running the{" "}
        <a href="/shortage-check-workflow/">shortage check workflow</a>.
      </p>
    </Guide>
  );
}
