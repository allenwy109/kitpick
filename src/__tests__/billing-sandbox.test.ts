import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { activationPayload, activateProject, applyOrderStatus, billingOrigin, buyerKey, checkMode } from "../lib/billing-sandbox";

it("runs billing checks on pull requests", () => {
  const workflow = readFileSync(".github/workflows/billing-check.yml", "utf8");
  for (const step of ["pull_request", "npm run typecheck", "npm test"])
    expect(workflow).toContain(step);
});

describe("HUB-19 verified checkout", () => {
  const source = readFileSync("src/app/SandboxAccount.tsx", "utf8");

  it("prompts for email verification and gates the checkout button", () => {
    expect(source).toMatch(/pilot\s*&&\s*!token\s*&&\s*<p>Verify your email before checkout/);
    expect(source).toMatch(/pilot\s*&&\s*token\s*&&\s*<button[^]*?run\(checkout\)/);
  });

  it("adds the token only to checkout and keeps the stored claim separate", () => {
    expect(source).toContain('call("checkout", sandbox ? {...info,token} : {...info,token,email})');
    expect(source).toContain('call("order-status", info)');
    expect(source).toContain("sessionStorage.setItem(key,JSON.stringify(info))");
  });
});

describe("CLIENT-01 billing origin", () => {
  const origin = "https://billing-sandbox.aiotfy.com";
  const live = "https://billing.aiotfy.com";
  it("accepts both exact origins", () => {
    expect(billingOrigin(live)).toBe(live);
    expect(billingOrigin(origin)).toBe(origin);
  });

  it.each([
    undefined, "", live + "/", live + "?test", live + "#test", live + ":443",
    live + "@example.org", live + ".example.org", live.replace("https", "http"), "https://other.billing-sandbox.aiotfy.com",
    "http://billing-sandbox.aiotfy.com", origin + ".example.org", origin + ":443",
    origin + "/", origin + "?test", origin + "#test", origin + "\n",
  ])("disables billing for %j", value => {
    expect(billingOrigin(value)).toBe("");
  });
});

describe("CLIENT-08 checkout session", () => {
  const key = "billing:test:kitpick:pro";
  const claim = JSON.stringify({ id: "order", sku: "pro", claim: "original" });

  function check(status: string) {
    const items = new Map([[key, claim]]);
    const action = applyOrderStatus(status, { removeItem: k => items.delete(k) }, key);
    return { ...action, stored: items.get(key) };
  }

  it.each(["pending", "created", "open", "missing"])("reuses the same claim for %s", status => {
    expect(check(status)).toMatchObject({ retry: true, stored: claim });
  });

  it.each(["expired", "failed", "refunded"])("allows a fresh checkout after %s", status => {
    const result = check(status);
    expect(result.stored).toBeUndefined();
    expect(result.retry).toBe(false);
    expect(result.notice).toContain(status);
  });

  it("keeps suspended orders locked for review", () => {
    expect(check("suspended")).toMatchObject({
      retry: false, stored: claim, notice: expect.stringMatching(/review/i),
    });
  });

  it("confirms payment and clears the pending lock", () => {
    const result = check("paid");
    expect(result.notice).toMatch(/payment received/i);
    expect(result.retry).toBe(false);
    expect(result.stored).toBeUndefined();
  });

  it("blocks unknown states without discarding the claim", () => {
    expect(check("unknown")).toMatchObject({ retry: false, stored: claim });
  });
});

describe("CLIENT-06 project activation", () => {
  it("requires a local project before requesting a grant", async () => {
    expect(await activateProject(() => null, "pro", async () => {
      throw Error("unexpected activation");
    })).toBe(false);
  });

  it.each([
    ["pro", "batch", true],
    ["other", "batch", false],
    ["pro", "other", false],
  ] as const)("checks the returned %s grant for %s", async (sku, workspace, expected) => {
    expect(await activateProject(() => "batch", "pro", async requested => {
      expect(requested).toBe("batch");
      return { sku, workspace };
    })).toBe(expected);
  });

  it("rejects an in-flight grant after a file change", async () => {
    let project = "first";
    expect(await activateProject(() => project, "pro", async workspace => {
      project = "second";
      return { sku: "pro", workspace };
    })).toBe(false);
  });
});

it("uses a stable Pro commitment across unmetered projects", async () => {
  const first = await activationPayload("token", "order", "pro", "one");
  const second = await activationPayload("token", "order", "pro", "two");
  expect(first.commitment).toEqual({ v: "kitpick:v1", c: expect.stringMatching(/^[a-f0-9]{64}$/) });
  expect(second.commitment).toEqual(first.commitment);
});

it.each([true, false])("requires the configured response mode (sandbox=%s)", sandbox => {
  expect(() => checkMode({ sandbox }, sandbox)).not.toThrow();
  expect(() => checkMode({ sandbox: !sandbox }, sandbox)).toThrow();
  expect(() => checkMode({}, sandbox)).toThrow();
});

it("isolates live retries by normalized buyer without storing the address", async () => {
  const base = "billing:live:kitpick:pro";
  const key = await buyerKey(base, " Buyer@Example.org ");
  expect(key).toBe(await buyerKey(base, "buyer@example.org"));
  expect(key).not.toBe(await buyerKey(base, "other@example.org"));
  expect(key).toMatch(/^billing:live:kitpick:pro:[a-f0-9]{64}$/);
});
