// Development-dependency audit with dated, named exceptions. The shipped site's dependencies are audited without
// exceptions (`npm audit --omit=dev` in the Justfile). Only an advisory listed here, for a development-only package,
// with no fixed version, and before its review date, is tolerated; anything else fails as `npm audit` would.
import { execFileSync } from "node:child_process";

// Add an entry here only after a written decision: { advisory: "GHSA-...", reviewBy: "YYYY-MM-DD" } plus the reason.
const EXCEPTIONS = [];

let report;
try {
  report = JSON.parse(
    execFileSync("npm", ["audit", "--json"], { encoding: "utf8" }),
  );
} catch (error) {
  // npm audit exits non-zero when it finds anything; its JSON report is still on stdout.
  report = JSON.parse(error.stdout);
}
const today = new Date().toISOString().slice(0, 10);
const failures = [];
for (const [name, entry] of Object.entries(report.vulnerabilities ?? {})) {
  for (const via of entry.via) {
    if (typeof via !== "object") continue;
    const id = String(via.url ?? "")
      .split("/")
      .at(-1);
    const exception = EXCEPTIONS.find((item) => item.advisory === id);
    if (exception === undefined)
      failures.push(`${name}: ${via.title} (${via.url})`);
    else if (today > exception.reviewBy)
      failures.push(
        `${name}: exception for ${id} expired on ${exception.reviewBy}`,
      );
  }
}
if (failures.length > 0) {
  console.error(
    `npm audit (development dependencies) failed:\n${failures.join("\n")}`,
  );
  process.exit(1);
}
console.log(
  EXCEPTIONS.length === 0
    ? "npm audit: no advisories, no exceptions"
    : `npm audit: no advisories beyond ${EXCEPTIONS.map((item) => item.advisory).join(", ")} (review by ${EXCEPTIONS.map((item) => item.reviewBy).join(", ")})`,
);
