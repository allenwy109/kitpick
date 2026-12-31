import sharp from "sharp";
import { createHash } from "node:crypto";
import { it, expect } from "vitest";
import { readFileSync, lstatSync, existsSync, readdirSync } from "node:fs";
const wave2Guides = [
  "unmapped-bundle-sku-pick-list/",
  "refunded-cancelled-orders-shopify-pick-list/",
];
const newGuides = [
  "nested-bundle-bom-expansion/",
  "shopify-order-export-continuation-rows/",
  "held-orders-shortage-restock-gap/",
  ...wave2Guides,
];
const guides = [
  "shopify-bundle-pick-list/",
  "kit-bom-csv-template/",
  "shortage-check-workflow/",
  ...newGuides,
];
const routes = ["", ...guides, "pricing/", "privacy/"];
const base = "https://kitpick.aiotfy.com/";
const read = (path: string) => readFileSync(path, "utf8");
const built = existsSync("out/index.html");
const forbidden =
  /[\u2013\u2014]|\.pages[.]dev|(?:^|[^@\w.-])(?:solo[.])?aiotfy[.]com\b/i;
const sites = [
  "https://localledger.aiotfy.com",
  "https://tonefolio.aiotfy.com",
  "https://w9ready.aiotfy.com",
  "https://memorialcard.aiotfy.com",
  "https://stocklabel.aiotfy.com",
  "https://depositproof.aiotfy.com",
  "https://redact.aiotfy.com",
  "https://visatimeline.aiotfy.com",
  "https://bundleindex.aiotfy.com",
  "https://briefdeck.aiotfy.com",
  "https://seatpatch.aiotfy.com",
  "https://sutravedic.com",
];
function decode(text: string) {
  return text
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}
const punctuation = /[!\u2013\u2014]/;

function checkContent(html: string, route: string) {
  const description = decode(
    html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? "",
  );
  expect(description.length).toBeGreaterThan(40);
  expect(description.length).toBeLessThanOrEqual(160);
  expect(description).not.toMatch(punctuation);
  const visible = decode(
    html
      .split(/<body[^>]*>/)[1]
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, "")
      .replace(/(<summary[^>]*>[\s\S]*?<\/summary>)[\s\S]*?<\/details>/g, "$1")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<[^>]+>/g, " "),
  ).replace(/\s+/g, " ");
  expect(visible).not.toMatch(punctuation);
  const blocks = Array.from(
    html.matchAll(
      /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
    ([, json]) => JSON.parse(json),
  );
  const types = blocks.map((block) => block["@type"]);
  if (!route) {
    expect(
      blocks.find((block) => block["@type"] === "SoftwareApplication"),
    ).toMatchObject({
      name: "KitPick",
      url: base,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web Browser",
      publisher: { "@type": "Organization", name: "Aiotfy" },
    });
    const resources = html.split("</main>")[1].split("<footer>")[0];
    for (const guide of guides.filter((g) => !wave2Guides.includes(g)))
      expect(resources).toContain('href="/' + guide + '"');
  } else {
    expect(
      blocks.find((block) => block["@type"] === "BreadcrumbList")
        ?.itemListElement,
    ).toMatchObject([
      { position: 1, name: "Home", item: base },
      {
        position: 2,
        name: decode(html.match(/<h1>(.*?)<\/h1>/)?.[1] ?? ""),
        item: base + route,
      },
    ]);
  }
  if (!route || newGuides.includes(route)) {
    expect(types).toEqual(expect.arrayContaining(["HowTo", "FAQPage"]));
  }
  for (const block of blocks) {
    const json = JSON.stringify(block);
    expect(json).not.toMatch(/"(aggregateRating|review|offers)":/i);
    expect(json).not.toMatch(punctuation);
    expect(block["@context"]).toBe("https://schema.org");
    if (block["@type"] === "HowTo") {
      expect(block.step.length).toBeGreaterThan(0);
      if (!route) expect(block.step).toHaveLength(4);
      for (const step of block.step) {
        expect(step["@type"]).toBe("HowToStep");
        expect(visible).toContain(step.name);
        expect(visible).toContain(step.text);
      }
    }
    if (block["@type"] === "FAQPage") {
      expect(block.mainEntity.length).toBeGreaterThan(0);
      if (!route) expect(block.mainEntity).toHaveLength(6);
      for (const item of block.mainEntity) {
        expect(item["@type"]).toBe("Question");
        expect(item.acceptedAnswer["@type"]).toBe("Answer");
        expect(visible).toContain(item.name);
        expect(visible).toContain(item.acceptedAnswer.text);
      }
    }
  }
}
it("has eleven routes and preserves all designer assets and SEO files", () => {
  checkWorkflows();
  expect(
    readdirSync("src/app", { recursive: true }).filter((p) =>
      /page\.tsx$/.test(String(p)),
    ),
  ).toHaveLength(11);
  for (const dir of built ? ["public", "out"] : ["public"]) {
    for (const name of [
      "logo.svg",
      "logo-dark.svg",
      "favicon.svg",
      "og-kitpick.png",
    ])
      expect(read(dir + "/" + name).length).toBeGreaterThan(100);
    const sitemap = read(dir + "/sitemap.xml");
    expect(sitemap.match(/<loc>/g)).toHaveLength(11);
    expect(read(dir + "/robots.txt")).toContain(
      "Sitemap: " + base + "sitemap.xml",
    );
    const llms = read(dir + "/llms.txt");
    expect(llms).not.toMatch(punctuation);
    for (const route of routes) {
      expect(sitemap).toContain("<loc>" + base + route + "</loc>");
      expect(llms).toContain("(" + base + route + ")");
    }
  }

  function checkWorkflows() {
    for (const dir of ["public", "out"])
      expect(existsSync(dir + "/.github")).toBe(false);
    expect(readdirSync(".github")).toEqual(["workflows"]);
    const reviewed: Record<string, string> = {
      "billing-check.yml": "7a8aa66e47d03432c289d1667e8c78b30dd4afc1631ef271ba6a696d73ad6479",
    };
    if (existsSync("src/app/HqControls.tsx"))
      reviewed["hq-client.yml"] = "61a9d7853c59f4dbea5528dd80837d94cbf85406b962fd19cbb7bd8a8b70ca9e";
    expect(readdirSync(".github/workflows").sort()).toEqual(Object.keys(reviewed).sort());
    for (const [file, hash] of Object.entries(reviewed)) {
      const path = ".github/workflows/" + file;
      expect(lstatSync(path).isFile()).toBe(true);
      expect(createHash("sha256").update(readFileSync(path)).digest("hex")).toBe(hash);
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
        read("src/app/geo.ts") +
        read("src/app/seo.ts");
    if (!built) html = html.replace(/\s+/g, " ");
    if (built) {
      checkContent(html, route);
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
    expect(html).toContain("/favicon.svg");
    const footer = html.split("<footer>")[1].split("</footer>")[0];
    for (const s of [
      "by Aiotfy",
      "kitpick@aiotfy.com",
      "/logo.svg",
      'href="/privacy/"',
    ])
      expect(footer).toContain(s);
    expect(
      Array.from(footer.matchAll(/href="(https?:\/\/[^"]+)"/g), (m) => m[1]),
    ).toEqual(sites);
  },
);
it("checks authored source, public files and exported HTML for forbidden strings", () => {
  for (const dir of built ? ["public", "src", "out"] : ["public", "src"])
    for (const entry of readdirSync(dir, {
      recursive: true,
      withFileTypes: true,
    })) {
      if (!entry.isFile() || (dir === "out" && !entry.name.endsWith(".html")))
        continue;
      const file = entry.parentPath + "/" + entry.name;
      expect(read(file), file).not.toMatch(forbidden);
    }
});
// Explicit integration run only, so the normal suite works offline.
if (process.env.KITPICK_CHECK_LINKS === "1") {
  it.each(sites)(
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

it("exports only the four YouTube rewrites and a lightweight portrait poster", async () => {
  for (const dir of built ? ["public", "out"] : ["public"]) {
    expect(read(dir + "/_redirects")).toBe(
      "/yt/profile / 200\n/yt/profile/ / 200\n/yt/yt-007 / 200\n/yt/yt-007/ / 200\n",
    );
    for (const file of ["sitemap.xml", "llms.txt"])
      expect(read(dir + "/" + file)).not.toContain("/yt/");
    const poster = readFileSync(dir + "/yt-walkthrough-poster.webp");
    expect(poster.length).toBeLessThanOrEqual(102400);
    expect(await sharp(poster).metadata()).toMatchObject({
      format: "webp",
      width: 540,
      height: 960,
    });
  }
});

it.runIf(built)("shows a local play button below the workbench before activation", () => {
  const html = read("out/index.html");
  expect(html).not.toMatch(/<iframe\b/i);
  expect(html).not.toMatch(
    /<(?:img|script|link|source|video)\b[^>]*(?:src|href|poster)="[^"]*(?:youtube(?:-nocookie)?|ytimg|googlevideo)\.com/i,
  );
  const help = html.split("</main>")[1].split("<footer>")[0];
  const button = help.match(/<button\b[^>]*aria-label="([^"]+)"[^>]*>[\s\S]*?<\/button>/);
  expect(button?.[1]).toMatch(/Play.*KitPick.*YouTube/);
  expect(button?.[1]).not.toMatch(punctuation);
  expect(button?.[0]).toContain('type="button"');
  expect(button?.[0]).toContain(
    '<img src="/yt-walkthrough-poster.webp" width="540" height="960" loading="lazy" alt=""',
  );
});

it.runIf(built)("matches the visible walkthrough and VideoObject to YT-007", () => {
  const html = read("out/index.html");
  const name = "What do you pick when a Shopify order is a bundle?";
  const description = [
    "Open KitPick and load the sample orders, bundle file, and inventory.",
    "KitPick expands each bundle into the parts you pull from the shelf.",
    "A bundle inside another bundle gets expanded too.",
    "With inventory loaded, orders that stock can fill show as ready to ship.",
    "Orders that run short are held, and the shortage tab lists what to restock.",
    "Download the batch pick list, and print packing slips for the same orders.",
    "The files stay in your browser.",
    "Try it at kitpick.aiotfy.com.",
  ].join(" ");
  expect(html).toContain("<h2>" + name + "</h2><p>" + description + "</p>");
  const videos = Array.from(
    html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
    ([, json]) => JSON.parse(json),
  ).filter((block) => block["@type"] === "VideoObject");
  expect(videos).toEqual([
    {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name,
      description,
      thumbnailUrl: base + "yt-walkthrough-poster.webp",
      uploadDate: "2026-12-27",
      duration: "PT33S",
      embedUrl: "https://www.youtube-nocookie.com/embed/RTwlSjgWZP8",
    },
  ]);
});

it.each([
  "unmapped-bundle-sku-pick-list/",
  "refunded-cancelled-orders-shopify-pick-list/",
])("meets CL-019 direct answer, 3-col table and red-line gates on /%s", (route) => {
  if (!built) return;
  const html = read("out/" + route + "index.html");
  const article = html.match(/<article>([\s\S]*?)<\/article>/)?.[1] ?? "";
  const firstP = article.match(/<h1>.*?<\/h1>\s*<p>([\s\S]*?)<\/p>/)?.[1] ?? "";
  const plainP = decode(firstP.replace(/<[^>]+>/g, " ")).trim();
  const words = plainP.split(/\s+/).filter(Boolean);
  expect(words.length).toBeGreaterThanOrEqual(40);
  expect(words.length).toBeLessThanOrEqual(60);
  const ths = Array.from(article.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g), (m) => decode(m[1].replace(/<[^>]+>/g, "")).trim());
  expect(ths).toEqual(["Symptom", "Likely cause", "What to check or fix"]);
  expect(article).not.toContain('href="/pricing/"');
  expect(article).toContain('href="/"');
  const visibleArticle = decode(article.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " "));
  expect(visibleArticle).not.toMatch(/[\u2013\u2014!$]|\b(?:price|prices|pricing|offers|trial|HIPAA|SOC\s*2|GDPR|ROI)\b|\.pages\.dev|\.vercel\.app/i);
});
