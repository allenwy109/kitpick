import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import SandboxAccount from "../app/SandboxAccount";
import { buyerKey } from "../lib/billing-sandbox";

// Keep hook state across manual renders without a browser DOM.
const slots: unknown[] = [];
let cursor = 0;
vi.mock("react", async (original) => ({
  ...(await original<typeof React>()),
  useState(initial: unknown) {
    const i = cursor++;
    slots[i] ??= initial;
    return [slots[i], (value: unknown) => (slots[i] = value)];
  },
  useRef(initial: unknown) {
    return (slots[cursor++] ??= { current: initial });
  },
  useEffect(effect: () => void) { effect(); },
}));

afterEach(() => {
  slots.length = 0;
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

it("starts a fresh live checkout after a delayed payment webhook", async () => {
  vi.useFakeTimers();
  const origin = "https://kitpick.aiotfy.com";
  const location = { origin, href: origin + "/?billing=return", assign: vi.fn() };
  const email = "buyer@example.org";
  const base = "billing:live:kitpick:pro";
  const key = await buyerKey(base, email);
  const receipt = { id: "original", sku: "pro", claim: "secret" };
  const items = new Map([[key, JSON.stringify(receipt)], [base + ":current", key]]);
  vi.stubEnv("NEXT_PUBLIC_BILLING_ORIGIN", "https://billing.aiotfy.com");
  vi.stubGlobal("React", React);
  vi.stubGlobal("window", { location, addEventListener: vi.fn() });
  vi.stubGlobal("location", location);
  vi.stubGlobal("history", { replaceState: (_: unknown, __: string, href: string) => location.href = href });
  vi.stubGlobal("sessionStorage", {
    getItem: (k: string) => items.get(k) ?? null,
    setItem: (k: string, v: string) => items.set(k, v),
    removeItem: (k: string) => items.delete(k),
  });

  let status = "pending";
  const ok = (body: object) => Response.json({ sandbox: false, ...body });
  const checkout = vi.fn(({ id }) => id === receipt.id
    ? Response.json({ error: "checkout_not_open" }, { status: 409 })
    : ok({ id, url: "https://checkout.stripe.com/new" }));
  const lookup = vi.fn(() => ok({ status }));
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (url.endsWith("/order-status")) return lookup();
    if (url.endsWith("/checkout")) return checkout(JSON.parse(String(init.body)));
    if (url.endsWith("/account/history")) return ok({
      orders: [{ ...receipt, status, active: true, created_at: "2026-01-01", currency: "usd", amount_minor: 1900 }],
    });
    return ok({ token: "verified" });
  });
  function render() {
    cursor = 0;
    return SandboxAccount({ product: "kitpick", origin });
  }
  render();
  await vi.advanceTimersByTimeAsync(9000);
  expect(lookup).toHaveBeenCalledTimes(5);
  expect(renderToStaticMarkup(render())).toContain("payment is processing");
  expect(items.has(key)).toBe(false);
  expect(items.has(base + ":current")).toBe(false);

  status = "paid"; // The webhook arrives after polling stops.
  const panel = () => render()!.props.children[1].props.children;
  const submit = () => panel()[2].props.onSubmit({ preventDefault() {} });
  panel()[2].props.children[0].props.children[1].props.onChange({ target: { value: email } });
  submit();
  await vi.advanceTimersByTimeAsync(0);
  submit();
  await vi.advanceTimersByTimeAsync(0);
  expect(renderToStaticMarkup(render())).toContain("paid");
  await panel()[1].props.onClick();
  expect(checkout.mock.results[0].value.status).toBe(200);
  expect(location.assign).toHaveBeenCalledWith("https://checkout.stripe.com/new");
});
