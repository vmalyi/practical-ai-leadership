#!/usr/bin/env node
// Copies the hero films (HTML animations) from docs/concept/demos/<film>/ to public/videos/<film>/, byte for byte.
// Only `index.html` and `fonts/` are copied. Another session owns the film sources; never edit the copies.
// Run it with `just videos-sync` after a film changes. tests/videos.test.mjs checks the copies equal the source.
import { cpSync, existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const siteRoot = fileURLToPath(new URL("..", import.meta.url));
export const SOURCE = join(siteRoot, "..", "docs", "concept", "demos");
export const TARGET = join(siteRoot, "public", "videos");

export function filmFolders() {
  return readdirSync(SOURCE)
    .filter((name) => existsSync(join(SOURCE, name, "index.html")))
    .sort();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const films = filmFolders();
  if (films.length === 0) {
    console.error(`no film folders found in ${SOURCE}`);
    process.exit(1);
  }
  for (const film of films) {
    const target = join(TARGET, film);
    rmSync(target, { recursive: true, force: true });
    cpSync(join(SOURCE, film, "index.html"), join(target, "index.html"), {
      recursive: true,
    });
    cpSync(join(SOURCE, film, "fonts"), join(target, "fonts"), {
      recursive: true,
    });
  }
  // Drop copies of films that no longer exist in the source.
  for (const name of readdirSync(TARGET)) {
    if (statSync(join(TARGET, name)).isDirectory() && !films.includes(name))
      rmSync(join(TARGET, name), { recursive: true, force: true });
  }
  console.log(`videos-sync: ${films.length} films copied to public/videos/`);
}
