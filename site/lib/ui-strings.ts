// Fixed interface text per language (P1-WP-12). Page copy lives in content/ (English) and content/de/ (German);
// this file holds only the words the components write themselves. The German words are the ones approved in the
// German review artifact (2026-12-07); the consent texts were added for the build and checked by a separate
// German grammar review.
import type { Locale } from "./locales";

export interface UiStrings {
  skipLink: string;
  navMain: string;
  navFooter: string;
  menu: string;
  challenges: string;
  about: string;
  imprint: string;
  privacy: string;
  home: string;
  breadcrumb: string;
  beforeAfter: string;
  rights: string;
  languageSwitch: string;
  makeAiWork: string;
  imprintH1: string;
  privacyH1: string;
  notFoundTitle: string;
  notFoundText: string;
  notFoundBack: string;
  videoPlay: string;
  carouselPrev: string;
  carouselNext: string;
  carouselPrevAria: string;
  carouselNextAria: string;
  linkedinBadge: string;
  postSource: string;
  askClaude: string;
  askChatgpt: string;
  askCopy: string;
  askCopied: string;
}

export const UI: Record<Locale, UiStrings> = {
  en: {
    skipLink: "Skip to main content",
    navMain: "Main",
    navFooter: "Footer",
    menu: "Menu",
    challenges: "Recruitment challenges",
    about: "About",
    imprint: "Imprint",
    privacy: "Privacy",
    home: "Home",
    breadcrumb: "Breadcrumb",
    beforeAfter: "Before and after",
    rights: "All rights reserved.",
    languageSwitch: "Language",
    makeAiWork: "Make AI work for your recruitment team",
    imprintH1: "Imprint",
    privacyH1: "Privacy Policy",
    notFoundTitle: "Page not found",
    notFoundText: "The page you requested does not exist.",
    notFoundBack: "Back to the home page",
    videoPlay: "Watch the demo",
    carouselPrev: "←",
    carouselNext: "→",
    carouselPrevAria: "Previous posts",
    carouselNextAria: "Next posts",
    linkedinBadge: "in",
    postSource: "Source",
    askClaude: "Ask Claude →",
    askChatgpt: "Ask ChatGPT →",
    askCopy: "Copy the prompt",
    askCopied: "Copied",
  },
  de: {
    skipLink: "Zum Hauptinhalt springen",
    navMain: "Hauptnavigation",
    navFooter: "Fußbereich",
    menu: "Menü",
    challenges: "Recruiting-Herausforderungen",
    about: "Über mich",
    imprint: "Impressum",
    privacy: "Datenschutz",
    home: "Startseite",
    breadcrumb: "Pfad",
    beforeAfter: "Vorher und nachher",
    rights: "Alle Rechte vorbehalten.",
    languageSwitch: "Sprache",
    makeAiWork: "KI im Team zum Laufen bringen",
    imprintH1: "Impressum",
    privacyH1: "Datenschutzerklärung",
    notFoundTitle: "Seite nicht gefunden",
    notFoundText: "Die gesuchte Seite gibt es nicht.",
    notFoundBack: "Zur Startseite",
    videoPlay: "Demo ansehen",
    carouselPrev: "←",
    carouselNext: "→",
    carouselPrevAria: "Vorherige Beiträge",
    carouselNextAria: "Nächste Beiträge",
    linkedinBadge: "in",
    postSource: "Quelle",
    askClaude: "Claude fragen →",
    askChatgpt: "ChatGPT fragen →",
    askCopy: "Prompt kopieren",
    askCopied: "Kopiert",
  },
};

export function uiStrings(locale: Locale = "en"): UiStrings {
  return UI[locale];
}
