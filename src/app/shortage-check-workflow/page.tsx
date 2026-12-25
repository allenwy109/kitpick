import { Guide, Table } from "../Guide";
import { seo } from "../seo";
const route = "shortage-check-workflow/";
export const metadata = seo(
  route,
  "Order Shortage Check Workflow | KitPick",
  "Reserve stock for whole orders, identify held shipments and turn component deficits into a restock CSV.",
);
export default function Page() {
  return (
    <Guide route={route} title="Check shortages before picking">
      <p>
        Load orders, bundle definitions and an inventory snapshot from the same
        cutoff time. KitPick checks complete orders in their first appearance
        order.
      </p>
      <h2>One missing filter can stall two shipments</h2>
      <p>
        Start with three mugs and one filter. The first order needs two of each.
        If a picker sets aside two mugs and the last filter for that incomplete
        order, the next order also stalls. Checking all components before
        setting anything aside keeps the second shipment moving.
      </p>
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
      <h2>Read the restock gap</h2>
      <p>
        The held order was short one filter when checked. After the other orders
        ship, completing the batch requires two mugs and two filters. The gap
        uses total demand minus starting stock. Ready Allocated counts only
        units reserved for complete orders.
      </p>
      <Table
        rows={[
          [
            "Component",
            "Demand",
            "On hand",
            "Ready allocated",
            "Gap",
            "Held orders",
          ],
          ["Mug", "5", "3", "3", "2", "#2101"],
          ["Filter", "3", "1", "1", "2", "#2101"],
        ]}
      />
      <h2>Run the packing bench</h2>
      <ol>
        <li>
          In Batch Pick List, choose Ready to Ship. Print the list and the
          matching ready packing slips.
        </li>
        <li>
          In Orders &amp; Packing Slips, select Held Shortage. Expand each order
          to see its missing units and parent kits.
        </li>
        <li>
          Download the Shortage CSV under Shortage &amp; Restock. Group
          replenishment by bin and use Affected Orders to locate waiting
          shipments.
        </li>
        <li>
          After receiving stock, reload current inventory and only outstanding
          orders. Reservations exist in this browser session and never update
          Shopify.
        </li>
      </ol>
    </Guide>
  );
}
