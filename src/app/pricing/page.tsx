import { Guide, Table, Email } from "../Guide";
import { seo } from "../seo";
const route = "pricing/";
const live =
  process.env.NEXT_PUBLIC_BILLING_ORIGIN === "https://billing.aiotfy.com";
export const metadata = seo(
  route,
  "Pricing and Export Limits | KitPick",
  live
    ? "Compare Free Starter and Single Store Pro. Multi-Store Warehouse is in early access."
    : "Use Free Starter for batches of up to 25 exported orders. Compare upcoming Pro and Multi-Store Warehouse plans.",
);
export default function Page() {
  return (
    <Guide route={route} title="KitPick pricing">
      <p>
        Free Starter is available now. Review the entire batch locally and
        export up to 25 active orders at a time.
      </p>
      <div className="grid md:grid-cols-3 gap-3">
        {[
          [
            "Free Starter",
            "$0",
            "Available now",
            "Full workbench, sample dataset, bundle expansion, shortage checks and PDF and CSV exports.",
          ],
          [
            "Single Store Pro",
            "$19/mo",
            live ? "Available now" : "Early access",
            "Unlimited orders per batch, saved browser presets and priority support.",
          ],
          [
            "Multi-Store Warehouse",
            "$39/mo",
            "Early access",
            "All Pro features plus multiple Shopify store CSV batches, multi-warehouse bin templates and team onboarding.",
          ],
        ].map(([name, price, tag, description], i) => (
          <section className="card p-5" key={name}>
            <span className="chip">{tag}</span>
            <h3 className="mt-3">{name}</h3>
            <b className="text-3xl block my-3">{price}</b>
            <p className="text-sm">{description}</p>
            {live && i === 1 && (
              <a className="btn primary mt-3" href="#billing-account">
                Subscribe to Pro
              </a>
            )}
          </section>
        ))}
      </div>
      <h2>Compare plans</h2>
      <Table
        rows={[
          [
            "Feature",
            "Free Starter",
            live ? "Pro" : "Pro (planned)",
            "Warehouse (planned)",
          ],
          ["Local processing and full previews", "Yes", "Yes", "Yes"],
          [
            "PDF and CSV exports per batch",
            "First 25 orders",
            "Unlimited",
            "Unlimited",
          ],
          ["Browser presets and priority support", "No", "Yes", "Yes"],
          ["Multi-store batches and warehouse templates", "No", "No", "Yes"],
          ["Team onboarding", "No", "No", "Yes"],
        ]}
      />
      <h2>How the free limit works</h2>
      <p>
        KitPick applies order exclusions first. For larger batches it
        recalculates the export using the first 25 active orders in file order,
        then applies your Ready, Held or All selection. Full previews can
        therefore differ from the downloaded totals.
      </p>
      {live ? (
        <p>
          Verify your email to subscribe to Pro. Multi-Store Warehouse is not
          yet available for purchase.
        </p>
      ) : (
        <>
          <h2>Request early access</h2>
          <p>
            Stripe Live checkout is being configured. Paid features are planned
            and checkout is unavailable. Email <Email /> to request early
            access.
          </p>
        </>
      )}
    </Guide>
  );
}
