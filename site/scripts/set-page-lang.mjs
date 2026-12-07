// Writes lang="<code>" into the built HTML of every page under out/<code>/ for each non-English language in
// lib/locales.ts (P1-WP-12). The root layout serves every page with lang="en", and a
// static export cannot set it per route; search engines, screen readers and the consent copy read the attribute.
import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { DEFAULT_LOCALE, LOCALES } from "../lib/locales.ts";

const OUT = new URL("../out/", import.meta.url).pathname;
const OPEN = '<html lang="en"';

function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pages(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

for (const locale of LOCALES) {
  if (locale === DEFAULT_LOCALE) continue;
  const root = join(OUT, locale);
  const found = existsSync(root) ? pages(root) : [];
  if (found.length === 0)
    throw new Error(`no ${locale} pages under out/${locale}/`);
  for (const path of found) {
    const html = readFileSync(path, "utf8");
    // The document opens with the doctype and Next's build comment, then <html>.
    if (html.indexOf(OPEN) < 0 || html.indexOf(OPEN) > 200)
      throw new Error(`${path} does not open with ${OPEN}`);
    writeFileSync(path, html.replace(OPEN, `<html lang="${locale}"`));
  }
  console.log(`${locale} page language set: ${found.length} page(s)`);
}
