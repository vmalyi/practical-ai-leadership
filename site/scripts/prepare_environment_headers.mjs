#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const environment = process.argv[2];
if (environment !== "staging" && environment !== "production") {
  console.error("usage: prepare_environment_headers.mjs staging|production");
  process.exit(2);
}

const output = fileURLToPath(new URL("../out/_headers", import.meta.url));
let headers = await readFile(output, "utf8");
headers = headers
  .replace(/\n\/\*\n\s+X-Robots-Tag: noindex, nofollow\n?/g, "\n")
  .trimEnd();
if (environment === "staging")
  headers += "\n\n/*\n  X-Robots-Tag: noindex, nofollow";
await writeFile(output, `${headers}\n`);
console.log(`site headers prepared for ${environment}`);
