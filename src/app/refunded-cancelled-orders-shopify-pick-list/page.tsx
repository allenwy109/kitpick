import { Guide, Table } from "../Guide";
import { EXCLUDED_FAQS, EXCLUDED_STEPS } from "../geo";
import { Instructions, Questions } from "../Instructions";
import { seo } from "../seo";

const route = "refunded-cancelled-orders-shopify-pick-list/";
export const metadata = seo(
  route,
  "Cancelled, Voided and Refunded Orders on a Shopify Pick List | KitPick",
  "Understand how KitPick filters Cancelled at timestamps, voided payments and refunded or partially_refunded Shopify orders before expanding bundle pick lists.",
);

export default function Page() {
  return (
    <Guide
      route={route}
      title="How Cancelled, Voided and Refunded Shopify Orders Are Excluded from a Pick List"
    >
      <p>KitPick excludes cancelled, voided and refunded Shopify orders by default before expanding bundles into component quantities. Any Cancelled at timestamp or voided Financial Status marks the entire order cancelled, while refunded and partially_refunded share the refunded filter, and continuation rows inherit the first row status.</p>
      <h2>Order exclusion troubleshooting</h2>
      <Table
        rows={[
          ["Symptom", "Likely cause", "What to check or fix"],
          [
            "Partially refunded order disappeared from the pick list",
            "partially_refunded shares the Exclude refunded toggle with full refunds",
            "Verify whether remaining unrefunded items must ship, or adjust the refunded filter carefully before exporting",
          ],
          [
            "Voided payment order is skipped even though Cancelled at is blank",
            "Financial Status value voided is treated as cancelled",
            "Confirm payment status in Shopify; voided orders stay excluded while Exclude cancelled is enabled",
          ],
          [
            "Cancelled order line items still appeared after manual spreadsheet edits",
            "Rows were re-sorted so a continuation row moved ahead of the first order row",
            "Re-export the Shopify orders CSV in original row order so the first row carries the order status",
          ],
          [
            "Already shipped order did not show up for picking",
            "Fulfillment Status is fulfilled and Exclude fulfilled is on by default",
            "Leave Exclude fulfilled enabled for daily picking unless you are reprinting a historical batch",
          ],
        ]}
      />
      <Instructions
        name="How to verify order exclusions before picking"
        description={metadata.description}
        steps={EXCLUDED_STEPS}
      />
      <Questions items={EXCLUDED_FAQS} />
      <p>
        Inspect live filter counts with sample data: open the workbench and
        click <a href="/">Load Sample Dataset</a> to toggle order filters in
        your browser with zero uploads. See also{" "}
        <a href="/shopify-order-export-continuation-rows/">
          Shopify order export continuation rows
        </a>
        ,{" "}
        <a href="/held-orders-shortage-restock-gap/">
          held orders and restock gap
        </a>{" "}
        and <a href="/shortage-check-workflow/">shortage check workflow</a>.
      </p>
    </Guide>
  );
}
