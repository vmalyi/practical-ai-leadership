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

// German copy (P1-WP-12). The labels are the ones approved in the German review artifact.
export const CONSENT_COPY_DE: ConsentCopy = {
  region: "Optionale Analyse-Einstellungen",
  heading: "Optionale Analyse",
  body: "Helfen Sie uns zu verstehen, wie Besucher practical-ai-leadership.com nutzen und wo die Website sie behindert. Wenn Sie zustimmen, nutzen wir PostHog für datenschutzfreundlich begrenzte Website-Analyse und Sitzungsaufzeichnung. Öffentliche Seitentexte und Beschriftungen der Oberfläche können in der Aufzeichnung lesbar sein. Wir zeichnen nicht auf, was Sie in ein Formular eingeben, keine E-Mail-Inhalte, keine Passwörter und keine rechtlichen Kontaktdaten. Sie können Ihre Wahl jederzeit ändern.",
  privacy: "Datenschutz",
  error:
    "Die Analyse konnte nicht aktiviert werden. Es wurde nichts aufgezeichnet. Bitte versuchen Sie es erneut.",
  accept: "Analyse akzeptieren",
  accepting: "Wird aktiviert …",
  reject: "Analyse ablehnen",
  stopping: "Wird beendet …",
  settings: "Analyse-Einstellungen",
};

// The page's language comes from <html lang> (German pages get lang="de" after the build). The consent layer and
// the settings button render only in the browser, after mount, so this never differs from the server HTML.
export function pageLanguage(): "en" | "de" {
  return typeof document !== "undefined" &&
    document.documentElement.lang === "de"
    ? "de"
    : "en";
}

export function useConsentCopy(): ConsentCopy {
  return pageLanguage() === "de" ? CONSENT_COPY_DE : CONSENT_COPY;
}
