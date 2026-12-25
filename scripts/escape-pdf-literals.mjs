import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// Keep pdf-lib's character mapping intact without literal dashes in the export.
const chunks = "out/_next/static/chunks";
for (const file of readdirSync(chunks)) {
  if (!file.endsWith(".js")) continue;
  const path = chunks + "/" + file;
  const js = readFileSync(path, "utf8");
  const escaped = js
    .replaceAll('"\u2013"', '"\\u2013"')
    .replaceAll('"\u2014"', '"\\u2014"');
  if (js !== escaped) writeFileSync(path, escaped);
}
