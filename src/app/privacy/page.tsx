import { Guide, Email } from "../Guide";
import { seo } from "../seo";
export const metadata = seo(
  "privacy/",
  "Privacy and Zero-Upload Processing | KitPick",
  "Learn how KitPick processes order, kit and inventory files entirely in your browser without server storage.",
);
export default function Page() {
  return (
    <Guide>
      <h1>Your CSV files stay on your device</h1>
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
        The browser loads static pages, scripts, fonts and images from this
        site. Processing makes zero external network requests. KitPick uses no
        third-party analytics or remote AI services. Visiting another site
        through a footer link opens that site separately.
      </p>
      <h2>Clearing data</h2>
      <p>
        Use Clear on each file or reload the page to reset the workbench.
        Downloads remain on your device until you remove them. For privacy
        questions, contact <Email />. Please leave customer records out of
        support messages.
      </p>
    </Guide>
  );
}
