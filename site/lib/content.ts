// Build-time reader for page copy per language (P1-WP-12): English in content/, German in content/de/ with the same
// file names. German text gets the agency term filled in (lib/locales.ts fillAgencyTerm); a placeholder left after
// that stops the build.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fillAgencyTerm, type Locale } from "./locales";

export function contentDir(locale: Locale): string {
  return locale === "de"
    ? join(process.cwd(), "content", "de")
    : join(process.cwd(), "content");
}

export function readContentText(locale: Locale, ...parts: string[]): string {
  const raw = readFileSync(join(contentDir(locale), ...parts), "utf8");
  if (locale !== "de") return raw;
  const text = fillAgencyTerm(raw);
  const left = /\{agenc[a-z]*\}/.exec(text);
  if (left) throw new Error(`content/de/${parts.join("/")}: ${left[0]} left`);
  return text;
}

export function readContentJson<T>(locale: Locale, ...parts: string[]): T {
  return JSON.parse(readContentText(locale, ...parts)) as T;
}
