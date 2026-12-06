// Booking link of one page (content/booking-links.json, keyed by page id).
import { readFileSync } from "node:fs";
import { join } from "node:path";

export function pageBooking(id: string): { area: string; url: string } {
  const all = JSON.parse(
    readFileSync(join(process.cwd(), "content", "booking-links.json"), "utf8"),
  ) as Record<string, { area: string; url: string } | string>;
  const entry = all[id];
  if (!entry || typeof entry === "string") throw new Error(`no booking: ${id}`);
  return { area: entry.area, url: entry.url };
}
