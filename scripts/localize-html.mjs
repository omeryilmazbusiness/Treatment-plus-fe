// Static export has one root layout, so every page is written with
// <html lang="tr">. Give the localized landing pages their own lang/dir so
// crawlers see the right language before any JavaScript runs.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const outDir = process.argv[2] ?? "out";
const pages = { en: "ltr", ar: "rtl", ru: "ltr" };
const tag = /<html lang="tr"/;

let failed = false;
for (const [locale, dir] of Object.entries(pages)) {
  const file = join(outDir, `${locale}.html`);
  const html = await readFile(file, "utf8");
  if (!tag.test(html)) {
    console.error(`localize-html: no <html lang="tr"> in ${file}`);
    failed = true;
    continue;
  }
  await writeFile(file, html.replace(tag, `<html lang="${locale}" dir="${dir}"`));
}
if (failed) process.exit(1);
console.log("localize-html ok");
