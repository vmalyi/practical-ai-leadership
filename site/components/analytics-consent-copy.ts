"use client";

export type ConsentCopy = Record<
  | "region"
  | "heading"
  | "body"
  | "privacy"
  | "error"
  | "accept"
  | "accepting"
  | "reject"
  | "stopping"
  | "settings",
  string
>;

export const CONSENT_COPY: ConsentCopy = {
  region: "Optional analytics settings",
  heading: "Optional analytics",
  body: "Help us understand how people use practical-ai-leadership.com and where the site gets in their way. If you accept, we use PostHog for privacy-limited website analytics and session replay. Public page copy and interface labels can be readable in replay. We do not record what you enter in a form, email content, passwords, or legal contact details. You can change your choice at any time.",
  privacy: "Privacy",
  error:
    "Analytics could not be enabled. Nothing was recorded. Please try again.",
  accept: "Accept analytics",
  accepting: "Enabling…",
  reject: "Reject analytics",
  stopping: "Stopping…",
  settings: "Analytics settings",
};

export function useConsentCopy(): ConsentCopy {
  return CONSENT_COPY;
}
