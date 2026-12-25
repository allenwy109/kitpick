import { createHash } from "node:crypto";
import { it, expect } from "vitest";
import { readFileSync, existsSync, readdirSync } from "node:fs";
const routes = [
  "",
  "shopify-bundle-pick-list/",
  "kit-bom-csv-template/",
  "shortage-check-workflow/",
  "pricing/",
  "privacy/",
];
const base = "https://kitpick.aiotfy.com/";
const read = (path: string) => readFileSync(path, "utf8");
const built = existsSync("out/index.html");
const forbidden = new RegExp(
  "[\\u2013\\u2014]|\\.pages[.]dev|https?://(?:solo[.])?aiotfy[.]com(?:/|[\"'\\s]|$)",
);
it("has six routes and preserves all designer assets and SEO files", () => {
  expect(existsSync(".github")).toBe(false);
  expect(
    readdirSync("src/app", { recursive: true }).filter((p) =>
      /page\.tsx$/.test(String(p)),
    ),
  ).toHaveLength(6);
  for (const dir of built ? ["public", "out"] : ["public"]) {
    for (const name of [
      "logo.svg",
      "logo-dark.svg",
      "favicon.svg",
      "og-kitpick.png",
    ])
      expect(read(dir + "/" + name).length).toBeGreaterThan(100);
    const sitemap = read(dir + "/sitemap.xml");
    expect(sitemap.match(/<loc>/g)).toHaveLength(6);
    expect(read(dir + "/robots.txt")).toContain(
      "Sitemap: " + base + "sitemap.xml",
    );
    for (const route of routes) {
      expect(sitemap).toContain("<loc>" + base + route + "</loc>");
      expect(read(dir + "/llms.txt")).toContain(base + route);
    }
  }
});
it.each(routes)(
  "provides metadata, contact and approved footer destinations at /%s",
  (route) => {
    let html = built
      ? read("out/" + route + "index.html")
      : read("src/app/layout.tsx") +
        read("src/app/" + route + "page.tsx") +
        read("src/app/seo.ts");
    if (!built) html = html.replace(/\s+/g, " ");
    if (built) {
      expect(html).toContain('rel="canonical" href="' + base + route + '"');
      expect(html).toContain(
        'property="og:url" content="' + base + route + '"',
      );
      expect(html).toContain(
        'name="twitter:image" content="' + base + 'og-kitpick.png"',
      );
      expect(html).toContain(
        'property="og:image" content="' + base + 'og-kitpick.png"',
      );
    } else {
      expect(html).toContain("canonical: url");
      expect(html).toContain(base);
    }
    for (const s of [
      "by Aiotfy",
      "kitpick@aiotfy.com",
      "/logo.svg",
      "/favicon.svg",
      "https://localledger.aiotfy.com",
      "https://tonefolio.aiotfy.com",
      "https://sutravedic.com",
    ])
      expect(html).toContain(s);
    expect(html).not.toMatch(forbidden);
  },
);
it("checks authored source and public copy for forbidden strings", () => {
  for (const dir of ["public", "src"])
    for (const path of readdirSync(dir, { recursive: true })) {
      if (/\.(tsx?|txt|xml|css)$/.test(String(path)))
        expect(read(dir + "/" + path)).not.toMatch(forbidden);
    }
});
// Explicit integration run only, so the normal suite works offline.
if (process.env.KITPICK_CHECK_LINKS === "1") {
  it.each([
    "https://localledger.aiotfy.com",
    "https://tonefolio.aiotfy.com",
    "https://sutravedic.com",
  ])(
    "checks HTTP 200 at %s",
    async (url) => {
      const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
      expect(response.status).toBe(200);
      await response.body?.cancel();
    },
    12000,
  );
}
it("discloses cookieless analytics and keeps file processing local", () => {
  const copy = read("src/app/privacy/page.tsx").replace(/\s+/g, " ");
  expect(copy).toContain(
    "only cookieless Cloudflare Web Analytics at the edge",
  );
  expect(copy).toContain("page performance and aggregate pageviews");
  expect(copy).toContain("File processing makes no network requests");
  expect(copy).toContain(
    "never collects, logs, or uploads order CSVs, BOM tables, inventory files, or customer addresses",
  );
  expect(copy).toContain("no remote AI services");
  expect(copy).not.toMatch(/no third-party analytics/i);
});
it("matches the finalized family artwork byte for byte", () => {
  const design = {
    "logo.svg":
      "6a2e82f80202862fe95ad50fe46027a26803385c8816912a2c3de8ba335a917c",
    "logo-dark.svg":
      "122f2e8e062b4c78c6ecf629edb7eff8139c456e9a364179f582394d564ee628",
    "logo-mark.svg":
      "e2b02ed8dc383ddcb1d33786e96428ba74c79904c02e302afc0901ccd09e528e",
    "logo-lockup-light.svg":
      "6a2e82f80202862fe95ad50fe46027a26803385c8816912a2c3de8ba335a917c",
    "logo-lockup-dark.svg":
      "122f2e8e062b4c78c6ecf629edb7eff8139c456e9a364179f582394d564ee628",
    "favicon.svg":
      "447116d8d4a7b68ecde9d393d420ea6f057f2724bd53f864b155b0bd886b6cec",
    "og-kitpick.png":
      "37aec68ba38ed65720f2c71278e7cabcdf3ff870df48c6e949cb68eee2489892",
  };
  for (const [name, digest] of Object.entries(design)) {
    expect(
      createHash("sha256")
        .update(readFileSync("public/" + name))
        .digest("hex"),
      name,
    ).toBe(digest);
  }
});
