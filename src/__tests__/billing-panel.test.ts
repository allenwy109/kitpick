import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.doUnmock("react");
  vi.resetModules();
});

it("opens on cancellation and scrolls each rendered return status into view", async () => {
  const status = { scrollIntoView: vi.fn() };
  const account = { querySelector: (selector: string) => selector === '[role="status"]' ? status : null };
  vi.doMock("react", () => ({
    useRef: () => ({ current: account }),
    useEffect: (effect: () => void) => effect(),
  }));
  vi.stubGlobal("window", { addEventListener: vi.fn() });
  const url = new URL("https://example.org/?billing=cancel");
  vi.stubGlobal("location", url);
  vi.stubGlobal("history", { replaceState: vi.fn() });
  const { useBillingPanel } = await import("../app/useBillingPanel");
  const open = vi.fn();
  const notify = vi.fn();
  useBillingPanel(true, false, "", open, notify);
  expect(open).toHaveBeenCalledWith(true);
  expect(notify).toHaveBeenCalledWith("Checkout cancelled. You have not been charged.");
  url.search = "?billing=return";
  useBillingPanel(true, true, "Processing", open, notify);
  useBillingPanel(true, true, "Payment received", open, notify);
  expect(status.scrollIntoView).toHaveBeenCalledTimes(2);
});

it("links only the live paid plans to the verification panel", async () => {
  vi.stubGlobal("React", React);
  vi.stubEnv("NEXT_PUBLIC_BILLING_ORIGIN", "https://billing.aiotfy.com");
  const { default: Pricing } = await import("../app/pricing/page");
  const html = renderToStaticMarkup(React.createElement(Pricing));
  expect(html.match(/href="#billing-account"/g)).toHaveLength(1);
  expect(html).not.toMatch(/Coming soon|opening soon|being configured|Planned for|checkout.stripe.com/i);
  const warehouse = html.split("Multi-Store Warehouse</h3>")[1].split("</section>")[0];
  expect(warehouse).not.toContain("#billing-account");
  expect(html).toContain("Early access");
  expect(html).toContain("Subscribe to Pro");
  expect(html).toContain("without the 25-order limit");
  expect(html).toContain("First 25 active orders");
  expect(html).not.toMatch(/preset|priority support/i);
  expect(warehouse).toContain("$39/mo");
});

it("keeps purchases unavailable without billing", async () => {
  vi.stubEnv("NEXT_PUBLIC_BILLING_ORIGIN", "");
  const { default: Pricing } = await import("../app/pricing/page");
  expect(renderToStaticMarkup(React.createElement(Pricing))).not.toContain("#billing-account");
});
