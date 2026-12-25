import { Guide, Table } from "../Guide";
import { seo } from "../seo";
const route = "shopify-bundle-pick-list/";
export const metadata = seo(
  route,
  "Shopify Bundle Pick List Guide | KitPick",
  "Map Shopify CSV columns, handle continuation rows and turn bundle orders into a bin-sorted pick list.",
);
export default function Page() {
  return (
    <Guide route={route} title="Build a Shopify bundle pick list">
      <p>
        A customer buys a pour-over set. The picker needs a dripper, paper
        filters and a mug. Connect the sold SKU to those three shelf locations
        in one batch.
      </p>
      <h2>1. Export the orders</h2>
      <p>
        In Shopify admin, open Orders and select Export. Choose the orders or
        date range for this pick run and a CSV format. Select Export orders to
        include line items. Save the order file as{" "}
        <code>orders_export.csv</code>. Keep the original headers and row order.
      </p>
      <h2>2. Check the column mapping</h2>
      <Table
        rows={[
          ["Shopify column", "How KitPick uses it"],
          [
            "Name",
            "Order number. All rows with the same value belong to one packing slip.",
          ],
          [
            "Financial Status",
            "Voided payments count as cancelled. Refunded and partially_refunded orders share the refund filter.",
          ],
          ["Fulfillment Status", "Fulfilled orders are excluded by default."],
          ["Cancelled at", "Any timestamp flags the whole order as cancelled."],
          [
            "Lineitem quantity",
            "Units sold. Two sets with three mugs per set require six mugs.",
          ],
          [
            "Lineitem sku",
            "Matches the bundle or physical component SKU after trimming and ignoring case.",
          ],
          [
            "Lineitem name",
            "Product label on the slip and a clue to missing kit mappings.",
          ],
          [
            "Shipping Name, Shipping Address1, Shipping Address2",
            "Recipient and street address.",
          ],
          [
            "Shipping City, Shipping Province, Shipping Zip, Shipping Country",
            "Locality and postal details on the slip.",
          ],
          [
            "Created at, Email, Notes",
            "The slip includes the date. Email and notes stay in the in-memory order record.",
          ],
        ]}
      />
      <p>
        Keep blank status and address cells on continuation rows. If #1001 has a
        refunded kit followed by a separate mug with a blank status, both rows
        inherit the refund flag. Sorting individual rows before import can put a
        blank row first and lose that information.
      </p>
      <h2>3. Match kits and review exceptions</h2>
      <p>
        Load the orders and a <a href="/kit-bom-csv-template/">bundle CSV</a>.
        Leave the three exclusions on unless you intend to reprocess those
        orders. Review partially refunded orders manually before including them.
        KitPick uses the original line quantities.
      </p>
      <h2>4. Print for picking and packing</h2>
      <p>
        Resolve unmapped kits first. An unmatched SKU counts as one physical
        product per unit sold. Add inventory to pick only complete orders.
        Download the bin-sorted batch list, then use Orders &amp; Packing Slips
        to print the same scope for the packing bench.
      </p>
    </Guide>
  );
}
