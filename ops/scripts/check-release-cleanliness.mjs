#!/usr/bin/env node
// Refuses unless this is a clean, detached, linked git worktree at the exact pushed origin/main commit.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { ENVIRONMENTS, isFullSha } from "./release-contract.mjs";

const [environment, build] = process.argv.slice(2);
try {
  if (!ENVIRONMENTS.includes(environment) || !isFullSha(build))
    throw new Error("environment and full build commit are required");
  const gitRaw = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const git = (...args) => gitRaw(...args).trim();
  const gitDir = resolve(git("rev-parse", "--git-dir"));
  const commonDir = resolve(git("rev-parse", "--git-common-dir"));
  if (gitDir === commonDir)
    throw new Error("release from a linked worktree (git worktree add --detach), not from the main checkout");
  let attached = true;
  try {
    git("symbolic-ref", "-q", "HEAD");
  } catch {
    attached = false;
  }
  if (attached) throw new Error("the worktree HEAD is on a branch; it must be detached");
  try {
    git("fetch", "--quiet", "origin", "main");
  } catch {
    throw new Error("could not fetch origin/main; the release SHA must be proven pushed");
  }
  if (git("rev-parse", "HEAD") !== build) throw new Error("HEAD differs from build_commit");
  if (git("rev-parse", "origin/main") !== build) throw new Error("origin/main differs from build_commit");
  // Release records may be uncommitted: the deployed SHA cannot contain its own evidence.
  const allowed = (path) => path.startsWith("ops/releases/");
  // Not trimmed: a porcelain line starts with a status column that can be a space.
  const lines = gitRaw("status", "--porcelain=v1", "--untracked-files=all").split("\n").filter(Boolean);
  for (const line of lines) {
    const path = line.slice(3).split(" -> ").at(-1);
    if (!allowed(path)) throw new Error(`repository has disallowed dirty path: ${path}`);
  }
  const guardPaths = ["ops/scripts", "ops/cf-cli", "ops/resource-identifiers.env", "site"];
  try {
    execFileSync("git", ["diff", "--quiet", build, "--", ...guardPaths]);
  } catch {
    throw new Error("release guard or site paths differ from build_commit");
  }
  console.log("release cleanliness verification: pass");
} catch (error) {
  console.error(`release cleanliness: ${error.stderr?.toString().trim() || error.message}`);
  process.exitCode = 1;
}
