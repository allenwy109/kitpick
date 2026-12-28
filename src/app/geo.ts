import { createElement } from "react";

export const SITE_URL = "https://kitpick.aiotfy.com/";
export const SITE_NAME = "KitPick";
export const PUBLISHER_NAME = "Aiotfy";

export function JsonLd({ data }: { data: object }) {
  return createElement("script", {
    type: "application/ld+json",
    dangerouslySetInnerHTML: {
      __html: JSON.stringify(data).replace(/</g, "\\u003c"),
    },
  });
}

const context = "https://schema.org";

export function softwareApplicationJsonLd() {
  return {
    "@context": context,
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    url: SITE_URL,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web Browser",
    description:
      "KitPick expands Shopify bundles, checks component stock and generates pick lists, packing slips and shortage reports in your browser.",
    publisher: { "@type": "Organization", name: PUBLISHER_NAME },
  };
}

export function breadcrumbJsonLd(route: string, pageTitle: string) {
  return {
    "@context": context,
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: pageTitle,
        item: SITE_URL + route,
      },
    ],
  };
}

export type Step = { name: string; text: string };
export type Faq = { question: string; answer: string };

export function howToJsonLd(name: string, description: string, steps: Step[]) {
  return {
    "@context": context,
    "@type": "HowTo",
    name,
    description,
    step: steps.map(({ name, text }) => ({ "@type": "HowToStep", name, text })),
  };
}

export function faqJsonLd(items: Faq[]) {
  return {
    "@context": context,
    "@type": "FAQPage",
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

export const HOME_HOWTO_STEPS: Step[] = [
  {
    name: "Load Shopify orders",
    text: "Drop your orders CSV into Shopify Orders. Keep the original headers and row order so line items stay with their order status.",
  },
  {
    name: "Map bundle components",
    text: "Add the Bundle / Kit BOM CSV with one row per component and the quantity needed for one kit. Check unmapped SKUs before picking.",
  },
  {
    name: "Check the batch",
    text: "Review the cancelled, refunded and fulfilled exclusions. Add an inventory CSV to separate ready orders from orders held for shortages.",
  },
  {
    name: "Export picking and packing files",
    text: "Download the batch pick list and packing slips for the same orders. If stock is short, download the shortage CSV for replenishment.",
  },
];

export const HOME_FAQS: Faq[] = [
  {
    question: "What does KitPick do with Shopify bundle orders?",
    answer:
      "KitPick (kitpick.aiotfy.com) by Aiotfy expands Shopify bundle orders into physical components, reserves stock for complete orders and reports shortages. It builds a batch pick list, packing slips and a shortage report in your browser from an orders CSV, a bundle bill of materials and an optional inventory file. Parsing and exports run locally with zero uploads.",
  },
  {
    question: "How does KitPick handle nested bundles?",
    answer:
      "A kit can contain another kit. KitPick expands nested kits into physical components and leaves the intermediate kit off the pick list. For example, two deluxe gifts that each hold one pour-over set and two bags of coffee need two drippers, two filter packs, two mugs and four bags. If kits contain each other, KitPick reports the cycle path so you can remove the incorrect row.",
  },
  {
    question: "Why do continuation rows in a Shopify orders export matter?",
    answer:
      "Rows with the same Name belong to one order, and blank status cells on later rows inherit that order's status. If you sort individual rows before import, a blank row can come first and lose that information. Keep the original headers and row order, and leave cancelled, refunded and fulfilled exclusions on unless you mean to reprocess those orders.",
  },
  {
    question: "How does KitPick decide which orders are ready to ship?",
    answer:
      "KitPick checks complete orders in the order they first appear in the file. An order that cannot be filled from the remaining stock is held as a shortage, and a later order can still be ready if the remaining stock covers it. Reservations stay in the current browser session and never update Shopify.",
  },
  {
    question: "What does the restock gap show in KitPick?",
    answer:
      "The gap is total component demand minus starting stock, so it shows what the batch still needs after ready orders ship. Ready Allocated counts only units reserved for complete orders. Use the shortage CSV to group replenishment by bin, then reload current inventory and only the outstanding orders after stock arrives.",
  },
  {
    question: "What happens to a SKU that is not in the bundle file?",
    answer:
      "An unmatched SKU counts as one physical product per unit sold. Resolve unmapped kits before printing, because a bundle SKU without a bill of materials row would otherwise be picked as a single item. SKU matching ignores capitalization and outer spaces, so check spelling when a kit does not expand.",
  },
];

export const BOM_STEPS: Step[] = [
  {
    name: "Check the column headers",
    text: "Kit SKU and Child SKU work as aliases for Bundle SKU and Component SKU. Quantity works for Qty.",
  },
  {
    name: "Define the outer kit",
    text: "Give each component its own row and repeat the bundle SKU on every row. Enter a positive quantity for one kit.",
  },
  {
    name: "Define the inner kit",
    text: "Copy KIT-POUROVER-SET from Component SKU into Bundle SKU on three new rows. Add one dripper, one filter pack and one mug.",
  },
  {
    name: "Verify the expansion",
    text: "Load the BOM with an order for two gifts. Check the physical quantities in Batch Pick List. If KitPick reports a cycle, follow the exact cycle path, correct the offending BOM row and reload the file.",
  },
];

export const BOM_FAQS: Faq[] = [
  {
    question: "Should I enter the quantity for the whole order?",
    answer:
      "Use the quantity for one kit. Entering four bags per gift would double the pick to eight bags when a customer orders two gifts.",
  },
  {
    question: "What would create a cycle in this example?",
    answer:
      "Adding KIT-DELUXE-GIFT as a component of KIT-POUROVER-SET would lead from the gift to the set and back to the gift. Remove that reverse link to keep the set inside the gift.",
  },
  {
    question: "Why does the pour-over set appear on my pick list?",
    answer:
      "If the set has no matching rows under Bundle SKU, KitPick treats it as a physical item. Check the spelling of the set SKU in both columns.",
  },
];

export const ROW_STEPS: Step[] = [
  {
    name: "Keep the export intact",
    text: "Keep the original headers and row order. For each Name, leave the row with the order details ahead of its continuation rows.",
  },
  {
    name: "Review partial refunds",
    text: "Check partially refunded orders manually against the items still owed. KitPick uses the original line quantities.",
  },
  {
    name: "Check all three switches",
    text: "Before exporting, review Exclude Cancelled, Exclude Refunded and Exclude Fulfilled. Leave each on unless you intend to reprocess those orders.",
  },
];

export const ROW_FAQS: Faq[] = [
  {
    question: "Should I delete rows with blank status cells?",
    answer:
      "Keep them. A second row for order #1001 can contain a separate mug with its own SKU and quantity. Deleting that row removes the mug from the order.",
  },
  {
    question: "Can I sort by bin without sorting the orders CSV?",
    answer:
      "Yes. Load the original export and use the Bin / Location column in Batch Pick List to sort the component list.",
  },
  {
    question: "Can I include only partial refunds with the refund switch?",
    answer:
      "The switch covers full and partial refunds together. Review both groups before turning off Exclude Refunded.",
  },
];

export const GAP_STEPS: Step[] = [
  {
    name: "Check held orders",
    text: "Select Held Shortage in Orders & Packing Slips. Expand each order to see which components were missing when it was checked.",
  },
  {
    name: "Plan replenishment",
    text: "Download the shortage CSV from Shortage & Restock. Group the gaps by bin and use Affected Orders to identify waiting shipments.",
  },
  {
    name: "Recheck outstanding orders",
    text: "After stock arrives, reload current inventory and only the outstanding orders. Reservations stay in the current browser session and never update Shopify.",
  },
];

export const GAP_FAQS: Faq[] = [
  {
    question: "Why can #2102 ship before #2101?",
    answer:
      "The first order needs two filters and only one is available. KitPick reserves nothing for that order, leaving one filter and three mugs available for later orders.",
  },
  {
    question: "Would one more filter clear the backlog?",
    answer:
      "After #2102 and #2103 ship, no mugs or filters remain. Order #2101 still needs two mugs and two filters.",
  },
  {
    question: "What if a component is missing from the inventory CSV?",
    answer:
      "During a stock check, KitPick treats a missing SKU as having zero units available. Check the SKU and the inventory snapshot before ordering more stock.",
  },
];

export const UNMAPPED_STEPS: Step[] = [
  {
    name: "Load the Shopify orders CSV and Bundle BOM CSV",
    text: "Drop both CSV files into the KitPick workbench in your browser so KitPick can match every ordered Lineitem sku against your Bundle SKU column.",
  },
  {
    name: "Review the unmapped SKU warnings",
    text: "Check the unmapped SKU list for any kit or bundle code (such as BOX-TASTER in the sample dataset) that did not match a Bundle SKU row.",
  },
  {
    name: "Verify spelling and BOM column headers",
    text: "SKU matching ignores capitalization and outer spaces, so check for typos, extra hyphens or wrong headers; KitPick accepts Bundle SKU or Kit SKU and Component SKU or Child SKU.",
  },
  {
    name: "Add missing component rows and reload the BOM",
    text: "Add one row per physical component with its positive quantity per single kit, save as UTF-8 CSV and reload the BOM file so the bundle expands into component picks.",
  },
  {
    name: "Re-check the batch pick list before printing",
    text: "Confirm the kit SKU no longer appears as a single physical item and that only physical components appear on the bin-sorted pick list.",
  },
];

export const UNMAPPED_FAQS: Faq[] = [
  {
    question: "What happens if a bundle SKU is missing from the BOM CSV?",
    answer:
      "KitPick counts an unmatched SKU as one physical item per unit sold and lists it as an unmapped warning. That behavior works for standalone single products, but a true bundle without BOM rows will appear on the pick list as one unexpanded item instead of its components.",
  },
  {
    question: "Does KitPick treat uppercase and lowercase SKUs differently?",
    answer:
      "No. SKU matching trims leading and trailing spaces and ignores capitalization, so box-taster and BOX-TASTER match the same key. Differences inside the SKU such as missing hyphens, underscores or typos still prevent a match.",
  },
  {
    question: "Why does BOX-TASTER appear as unmapped in the KitPick sample dataset?",
    answer:
      "In the sample dataset, order #1005 includes BOX-TASTER, which has on-hand inventory in bin D-04 but no component rows in the sample BOM. KitPick flags BOX-TASTER so you can verify whether it is a pre-packed item or a bundle missing its recipe.",
  },
  {
    question: "What happens if a BOM row points a bundle back to itself?",
    answer:
      "KitPick detects circular kit references during expansion and reports the cycle path instead of looping. Remove or fix the recursive row in your BOM CSV and reload the file.",
  },
];

export const EXCLUDED_STEPS: Step[] = [
  {
    name: "Export orders from Shopify with default columns intact",
    text: "Keep Name, Financial Status, Fulfillment Status, Cancelled at, Lineitem quantity, Lineitem sku and Lineitem name in their original row order.",
  },
  {
    name: "Load the orders CSV into KitPick",
    text: "KitPick reads status fields from the first row of each order number and applies those flags to every continuation row under the same order.",
  },
  {
    name: "Check the default order exclusion toggles",
    text: "By default KitPick excludes cancelled orders (Cancelled at populated or Financial Status voided), refunded orders (refunded or partially_refunded) and fulfilled orders.",
  },
  {
    name: "Review excluded counts before checking component stock",
    text: "Confirm that voided, cancelled and refunded orders are excluded so they do not reserve component stock or inflate the shortage report.",
  },
  {
    name: "Export the pick list and packing slips from the active batch",
    text: "Download the batch pick list, packing slips and shortage CSV once only the orders that still need fulfillment remain active.",
  },
];

export const EXCLUDED_FAQS: Faq[] = [
  {
    question: "How does KitPick identify a cancelled Shopify order?",
    answer:
      "KitPick marks an order cancelled when the Cancelled at column contains any timestamp or when Financial Status matches voided. With the default Exclude cancelled filter enabled, the entire order and all of its continuation rows stay off the pick list.",
  },
  {
    question: "How are refunded and partially_refunded orders handled?",
    answer:
      "Both refunded and partially_refunded in Financial Status match the same refunded filter in KitPick. When Exclude refunded is on, neither order type enters component demand, so check partially refunded orders separately if remaining items still need to ship.",
  },
  {
    question: "What if continuation rows have blank Financial Status or Cancelled at cells?",
    answer:
      "Shopify leaves order-level status columns blank on continuation rows for multi-item orders. KitPick reads Financial Status, Fulfillment Status and Cancelled at from the first row of each order number and applies them to every line item in that order.",
  },
  {
    question: "Do excluded orders consume on-hand component inventory?",
    answer:
      "No. Order filters run before bundle expansion and stock allocation, so excluded cancelled, voided, refunded and fulfilled orders do not allocate stock or trigger false shortages.",
  },
];
