"use client";

import { POLICY_VERSION } from "@/lib/analytics-config";

// The visitor's choice lives only in this browser's localStorage; nothing is sent to a server.
export const LOCAL_CHOICE_KEY = "pal-analytics-consent";
export const CHOICE_LIFETIME_DAYS = 180;
export const CHOICE_LIFETIME_MS = CHOICE_LIFETIME_DAYS * 24 * 60 * 60 * 1000;

export type LocalChoice = "accepted" | "rejected" | "withdrawn";

const CHOICES: readonly string[] = ["accepted", "rejected", "withdrawn"];

export function readLocalChoice(
  now = Date.now(),
  storage: Pick<Storage, "getItem" | "removeItem"> = localStorage,
): LocalChoice | null {
  try {
    const raw = storage.getItem(LOCAL_CHOICE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Record<string, unknown>;
    if (
      value.policy_version !== POLICY_VERSION ||
      typeof value.choice !== "string" ||
      !CHOICES.includes(value.choice) ||
      typeof value.expires_at !== "string" ||
      Date.parse(value.expires_at) <= now
    ) {
      storage.removeItem(LOCAL_CHOICE_KEY);
      return null;
    }
    return value.choice as LocalChoice;
  } catch {
    try {
      storage.removeItem(LOCAL_CHOICE_KEY);
    } catch {
      // Storage is unavailable; the visitor is asked again on the next page.
    }
    return null;
  }
}

export function writeLocalChoice(
  choice: LocalChoice,
  now = Date.now(),
  storage: Pick<Storage, "setItem"> = localStorage,
): void {
  storage.setItem(
    LOCAL_CHOICE_KEY,
    JSON.stringify({
      choice,
      decided_at: new Date(now).toISOString(),
      expires_at: new Date(now + CHOICE_LIFETIME_MS).toISOString(),
      policy_version: POLICY_VERSION,
    }),
  );
}

export function clearLocalChoice(
  storage: Pick<Storage, "removeItem"> = localStorage,
): void {
  storage.removeItem(LOCAL_CHOICE_KEY);
}
