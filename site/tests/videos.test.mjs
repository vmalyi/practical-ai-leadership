import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const siteRoot = fileURLToPath(new URL("..", import.meta.url));
const source = join(siteRoot, "..", "docs", "concept", "demos");
const target = join(siteRoot, "public", "videos");
const films = readdirSync(source).filter((name) =>
  existsSync(join(source, name, "index.html")),
);

function files(dir, base = "") {
  return readdirSync(join(dir, base), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(dir, join(base, e.name)) : [join(base, e.name)],
  );
}

test("the 9 film folders exist in the docs source", () => {
  assert.equal(films.length, 9, films.join(", "));
});

test("public/videos holds a byte-identical copy of every film (run `just videos-sync` if this fails)", () => {
  for (const film of films) {
    const sourceFiles = ["index.html"].concat(
      files(join(source, film), "fonts").map((f) => f),
    );
    assert.ok(sourceFiles.length > 1, `${film}: no fonts in the source`);
    for (const rel of sourceFiles) {
      const copy = join(target, film, rel);
      assert.ok(existsSync(copy), `${film}/${rel} missing in public/videos`);
      assert.ok(
        readFileSync(join(source, film, rel)).equals(readFileSync(copy)),
        `${film}/${rel} differs from docs/concept/demos`,
      );
    }
    assert.deepEqual(
      files(join(target, film)).sort(),
      sourceFiles.sort(),
      `${film}: public/videos has other files than the source`,
    );
  }
  assert.deepEqual(
    readdirSync(target).sort(),
    films.slice().sort(),
    "public/videos has other folders than the source",
  );
});

test("every iframe in content/video-map.json points to a delivered film", () => {
  const map = JSON.parse(
    readFileSync(join(siteRoot, "content", "video-map.json"), "utf8"),
  );
  const entries = Object.entries(map)
    .filter(([key]) => !key.startsWith("_"))
    .flatMap(([, value]) => (Array.isArray(value) ? value : [value]));
  assert.equal(entries.length, 1 + 11 + 8);
  for (const entry of entries) {
    assert.match(entry.src, /^\/videos\/[a-z-]+\/\?embed=1(&v=inhouse)?$/);
    assert.ok(films.includes(entry.film), `${entry.film} is not a film`);
    assert.ok(entry.src.startsWith(`/videos/${entry.film}/`));
    assert.equal(entry.src.includes("v=inhouse"), entry.cut === "inhouse");
    assert.ok(["agency", "inhouse", "one"].includes(entry.cut));
    assert.ok(entry.title.startsWith("Demo video: "));
  }
});

// P1-WP-12: the German films (docs/concept/demos-de/ -> public/videos-de/) and the German video map.
test("public/videos-de holds a byte-identical copy of every German film", () => {
  const sourceDe = join(siteRoot, "..", "docs", "concept", "demos-de");
  const targetDe = join(siteRoot, "public", "videos-de");
  const filmsDe = readdirSync(sourceDe).filter((name) =>
    existsSync(join(sourceDe, name, "index.html")),
  );
  assert.deepEqual(filmsDe.slice().sort(), films.slice().sort());
  for (const film of filmsDe) {
    for (const rel of ["index.html"].concat(
      files(join(sourceDe, film), "fonts"),
    ))
      assert.ok(
        readFileSync(join(sourceDe, film, rel)).equals(
          readFileSync(join(targetDe, film, rel)),
        ),
        `${film}/${rel} differs from docs/concept/demos-de`,
      );
    assert.match(
      readFileSync(join(targetDe, film, "index.html"), "utf8"),
      /<html lang="de"/,
    );
  }
  assert.deepEqual(readdirSync(targetDe).sort(), filmsDe.slice().sort());
});

test("every iframe in content/de/video-map.json points to a German film", () => {
  const en = JSON.parse(
    readFileSync(join(siteRoot, "content", "video-map.json"), "utf8"),
  );
  const de = JSON.parse(
    readFileSync(join(siteRoot, "content", "de", "video-map.json"), "utf8"),
  );
  const list = (map) =>
    Object.entries(map)
      .filter(([key]) => !key.startsWith("_"))
      .flatMap(([, value]) => (Array.isArray(value) ? value : [value]));
  const [enEntries, deEntries] = [list(en), list(de)];
  assert.equal(deEntries.length, enEntries.length);
  deEntries.forEach((entry, index) => {
    assert.equal(
      entry.src,
      enEntries[index].src.replace("/videos/", "/videos-de/"),
    );
    assert.equal(entry.film, enEntries[index].film);
    assert.ok(entry.title.startsWith("Demovideo: "), entry.title);
  });
});
