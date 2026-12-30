import { Guide, Email } from "../Guide";
import { seo } from "../seo";
const route = "privacy/";
export const metadata = seo(
  route,
  "Privacy and Zero-Upload Processing | KitPick",
  "Learn how KitPick processes order, kit and inventory files entirely in your browser without server storage.",
);
export default function Page() {
  return (
    <Guide route={route} title="Your CSV files stay on your device">
      <p>
        KitPick processes orders, kit definitions and inventory entirely in
        browser memory. It uploads zero file data and stores no order
        information on a server.
      </p>
      <h2>When you open a file</h2>
      <p>
        FileReader reads the CSV locally. JavaScript groups orders, expands kits
        and checks stock in the current tab. The workbench does not save these
        records in cookies, local storage or a database.
      </p>
      <h2>When you download a batch</h2>
      <p>
        KitPick builds PDFs with pdf-lib and formats CSV files in the browser.
        Temporary Blob URLs let your browser save the output locally. Packing
        slips contain names and addresses. Protect downloaded files and printed
        copies as you would your Shopify export.
      </p>
      <h2>Network activity</h2>
      <p>
        KitPick uses cookieless Cloudflare Web Analytics at the edge to
        measure page performance and aggregate pageviews. File processing makes
        no network requests. KitPick never collects, logs, or uploads order
        CSVs, BOM tables, inventory files, or customer addresses. KitPick uses
        no remote AI services.
      </p>
      <h2>Clearing data</h2>
      <p>
        Use Clear on each file or reload the page to reset the workbench.
        Downloads remain on your device until you remove them. For privacy
        questions, contact <Email />. Please leave customer records out of
        support messages.
      </p>
      <section>
        <h2>Optional HQ analytics</h2>
        <p>Your browser saves your choice in localStorage. If you opt in, Aiotfy HQ receives usage events at events.aiotfy.com/v1/events with a random visitor ID valid for up to 30 days in localStorage, a session ID, channel and campaign code. Optional feedback sends only the product, a submission ID, topic, rating and reason to events.aiotfy.com/v1/feedback. Neither request includes filenames or file contents. To withdraw, select HQ analytics · change and then No thanks. Do Not Track and Global Privacy Control block both requests.</p>
      </section>
    </Guide>
  );
}
