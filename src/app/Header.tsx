"use client";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { ChevronDown, ShieldCheck } from "lucide-react";
export default function Header() {
  const path = usePathname();
  return (
    <header>
      <div className="wrap flex items-center">
        <a href="/">
          <Image
            priority
            src="/logo.svg"
            width={122}
            height={38}
            alt="KitPick"
          />
        </a>
        <nav>
          <a className={path === "/" ? "active" : ""} href="/">
            Workbench
          </a>
          <a
            className={path.includes("template") ? "active" : ""}
            href="/kit-bom-csv-template/"
          >
            CSV Templates
          </a>
          <details
            className={/workflow|pick-list/.test(path) ? "active" : ""}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget))
                e.currentTarget.open = false;
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") e.currentTarget.open = false;
            }}
          >
            <summary>
              Guides <ChevronDown size={15} />
            </summary>
            <div>
              <a href="/shopify-bundle-pick-list/">Shopify bundle pick list</a>
              <a href="/shortage-check-workflow/">Shortage check workflow</a>
            </div>
          </details>
          <a
            className={path.includes("pricing") ? "active" : ""}
            href="/pricing/"
          >
            Pricing
          </a>
        </nav>
        <a
          className="ml-auto flex items-center gap-2 text-[13px]"
          href="/privacy/"
        >
          <ShieldCheck size={17} />
          Privacy
        </a>
      </div>
    </header>
  );
}
