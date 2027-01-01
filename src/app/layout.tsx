import BillingAccount from "./BillingAccount";
import { SITE_URL } from "./geo";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./globals.css";
import Header from "./Header";
import Image from "next/image";
export const metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: "/favicon.svg" },
};
import HqControls, {RelatedTool} from "./HqControls";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
        <RelatedTool /><HqControls />
        <footer>
          <div className="wrap flex items-center flex-wrap gap-5">
            <div className="flex items-center gap-2 whitespace-nowrap max-sm:w-full">
              <Image src="/logo.svg" width={76} height={29} alt="KitPick" />
              <span>by Aiotfy</span>
            </div>
            <a href="mailto:kitpick@aiotfy.com">kitpick@aiotfy.com</a>
            <a href="/privacy/">Privacy</a>
            <div className="grid w-full grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-y-3 border-t border-stone-200 pt-5">
              <a href="https://localledger.aiotfy.com">LocalLedger</a>
              <a href="https://tonefolio.aiotfy.com">Tonefolio</a>
              <a href="https://w9ready.aiotfy.com">W9Ready</a>
              <a href="https://memorialcard.aiotfy.com">MemorialCard</a>
              <a href="https://stocklabel.aiotfy.com">StockLabel</a>
              <a href="https://depositproof.aiotfy.com">DepositProof</a>
              <a href="https://redact.aiotfy.com">Redact</a>
              <a href="https://visatimeline.aiotfy.com">VisaTimeline</a>
              <a href="https://bundleindex.aiotfy.com">BundleIndex</a>
              <a href="https://briefdeck.aiotfy.com">BriefDeck</a>
              <a href="https://seatpatch.aiotfy.com">SeatPatch</a>
              <a href="https://sutravedic.com">Sutra Vedic</a>
            </div>
          </div>
        </footer>
      <BillingAccount product="kitpick" origin="https://kitpick.aiotfy.com" />
      </body>
    </html>
  );
}
