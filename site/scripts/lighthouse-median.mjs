#!/usr/bin/env node
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const THRESHOLDS = {
  performance: 90,
  accessibility: 100,
  "best-practices": 95,
  seo: 100,
};

export function median(values) {
  const ordered = [...values].sort((a, b) => a - b);
  return ordered[Math.floor(ordered.length / 2)];
}

export function summarize(runs) {
  return Object.fromEntries(
    Object.keys(THRESHOLDS).map((category) => [
      category.replace("-", "_"),
      median(runs.map((run) => run[category])),
    ]),
  );
}

export function completionRecord(runId, reportBytes, completedAt) {
  if (
    !/^run-[123]$/.test(runId) ||
    !Number.isFinite(Date.parse(completedAt)) ||
    new Date(Date.parse(completedAt)).toISOString() !== completedAt
  )
    throw new Error("Lighthouse completion identity or timestamp is invalid");
  return {
    schema_version: 1,
    run_id: runId,
    completed_at: completedAt,
    report_sha256: createHash("sha256").update(reportBytes).digest("hex"),
  };
}

async function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => resolve(address.port));
    });
  });
}

async function waitFor(url) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`static server did not become ready at ${url}`);
}

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "inherit", ...options });
    child.on("error", reject);
    child.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`${command} exited ${code}`)),
    );
  });
}

export async function main(args = process.argv.slice(2)) {
  const port = await freePort();
  const outputIndex = args.indexOf("--evidence-output-dir");
  if (outputIndex >= 0 && !args[outputIndex + 1])
    throw new Error("--evidence-output-dir requires a path");
  const reportDirectory =
    outputIndex >= 0
      ? args[outputIndex + 1]
      : await mkdtemp(join(tmpdir(), "pal-lighthouse-"));
  await mkdir(reportDirectory, { recursive: true });
  const server = spawn("python3", ["scripts/serve_static.py"], {
    env: { ...process.env, PAL_SITE_PORT: String(port) },
    stdio: "ignore",
  });
  const url = `http://127.0.0.1:${port}/`;
  const runs = [];
  const completionTimes = [];
  try {
    await waitFor(url);
    for (let index = 1; index <= 3; index += 1) {
      const report = join(reportDirectory, `run-${index}.json`);
      await run("node_modules/.bin/lighthouse", [
        url,
        "--quiet",
        "--output=json",
        `--output-path=${report}`,
        "--only-categories=performance,accessibility,best-practices,seo",
        "--form-factor=mobile",
        "--throttling-method=simulate",
        // Without this, every killed headless Chrome leaves a 1.4 GB app copy
        // in the macOS temp folder (code_sign_clone).
        "--chrome-flags=--headless=new --no-sandbox --disable-features=MacAppCodeSignClone",
      ]);
      const reportBytes = await readFile(report);
      const result = JSON.parse(reportBytes);
      const completedAt = new Date().toISOString();
      if (completionTimes.includes(completedAt))
        throw new Error(
          "Lighthouse runs must have distinct completion timestamps",
        );
      completionTimes.push(completedAt);
      await writeFile(
        join(reportDirectory, `run-${index}.completed.json`),
        `${JSON.stringify(completionRecord(`run-${index}`, reportBytes, completedAt), null, 2)}\n`,
      );
      runs.push(
        Object.fromEntries(
          Object.keys(THRESHOLDS).map((category) => [
            category,
            Math.round(result.categories[category].score * 100),
          ]),
        ),
      );
    }
  } finally {
    server.kill("SIGTERM");
  }
  const medians = summarize(runs);
  const summary = {
    runs,
    median: medians,
    thresholds: THRESHOLDS,
    ...(outputIndex >= 0 ? { evidence_directory: reportDirectory } : {}),
  };
  console.log(JSON.stringify(summary));
  for (const [category, threshold] of Object.entries(THRESHOLDS)) {
    const key = category.replace("-", "_");
    if (medians[key] < threshold)
      throw new Error(
        `${category} median ${medians[key]} is below ${threshold}`,
      );
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
