import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./globals.css";
import Header from "./Header";
import Image from "next/image";
export const metadata = {
  metadataBase: new URL("https://kitpick.aiotfy.com"),
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
        <footer>
          <div className="wrap flex items-center flex-wrap gap-5">
            <div className="flex items-center gap-2">
              <Image src="/logo.svg" width={76} height={29} alt="KitPick" />
              <span>by Aiotfy</span>
            </div>
            <a href="mailto:kitpick@aiotfy.com">kitpick@aiotfy.com</a>
            <a href="/privacy/">Privacy</a>
            <div className="ml-auto flex flex-wrap gap-5">
              <a href="https://localledger.aiotfy.com">LocalLedger</a>
              <a href="https://tonefolio.aiotfy.com">Tonefolio</a>
              <a href="https://sutravedic.com">Sutra Vedic</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
