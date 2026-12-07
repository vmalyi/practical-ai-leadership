#!/usr/bin/env node
// Copies the hero films (HTML animations) from docs/concept/demos/<film>/ to public/videos/<film>/, and the German
// films (P1-WP-12) from docs/concept/demos-de/<film>/ to public/videos-de/<film>/, byte for byte.
// Only `index.html` and `fonts/` are copied. Another session owns the film sources; never edit the copies.
// Run it with `just videos-sync` after a film changes. tests/videos.test.mjs checks the copies equal the source.
import { cpSync, existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const siteRoot = fileURLToPath(new URL("..", import.meta.url));
export const SOURCE = join(siteRoot, "..", "docs", "concept", "demos");
export const TARGET = join(siteRoot, "public", "videos");
export const SOURCE_DE = join(siteRoot, "..", "docs", "concept", "demos-de");
export const TARGET_DE = join(siteRoot, "public", "videos-de");

export function filmFolders(source = SOURCE) {
  return readdirSync(source)
    .filter((name) => existsSync(join(source, name, "index.html")))
    .sort();
}

function sync(source, target) {
  const films = filmFolders(source);
  if (films.length === 0) {
    console.error(`no film folders found in ${source}`);
    process.exit(1);
  }
  for (const film of films) {
    const to = join(target, film);
    rmSync(to, { recursive: true, force: true });
    cpSync(join(source, film, "index.html"), join(to, "index.html"), {
      recursive: true,
    });
    cpSync(join(source, film, "fonts"), join(to, "fonts"), {
      recursive: true,
    });
  }
  // Drop copies of films that no longer exist in the source.
  for (const name of readdirSync(target)) {
    if (statSync(join(target, name)).isDirectory() && !films.includes(name))
      rmSync(join(target, name), { recursive: true, force: true });
  }
  console.log(`videos-sync: ${films.length} films copied to ${target}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  sync(SOURCE, TARGET);
  sync(SOURCE_DE, TARGET_DE);
}
