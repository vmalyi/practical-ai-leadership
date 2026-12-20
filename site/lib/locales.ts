// Every language the site speaks (P1-WP-12). English is the default: its pages sit at the
// root, German pages under /de/ with German addresses, and English is the x-default. content/pages.json pairs each
// English address with its German address (`addressDe`); URLs, canonicals, hreflang, the sitemap, <html lang>, the
// language switch, the browser-language redirect and the language check all come from that one list.
import pagesData from "../content/pages.json" with { type: "json" };

export const LOCALES = ["en", "de"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

// Where a visitor's English choice is kept for the visit (sessionStorage, value "en"). No cookie and no identifier:
// it only keeps the language the visitor clicked, so it needs no consent (TDDDG § 25(2) no. 2).
export const LANGUAGE_CHOICE_KEY = "pal.lang";

// The Open Graph locale of each language.
export const OG_LOCALE: Record<Locale, string> = { en: "en_US", de: "de_DE" };

// The German word for the agencies this site serves, in one place (P1-WP-12). German copy writes {agency} and
// {agencies}; fillAgencyTerm puts the word in at build time. Both candidate words are feminine and decline alike.
// Fixed phrases that are not the audience label (a measured search phrase) are written out in the copy instead.
export const AGENCY_TERM_DE = {
  singular: "Personalberatung",
  plural: "Personalberatungen",
};

export function fillAgencyTerm(text: string): string {
  return text
    .replaceAll("{agencies}", AGENCY_TERM_DE.plural)
    .replaceAll("{agency}", AGENCY_TERM_DE.singular);
}

export interface SitePage {
  id: string;
  name: string;
  designFile: string;
  address: string;
  addressDe: string;
  breadcrumb: string[];
  breadcrumbDe: string[];
  // The day this page's copy last changed on production (YYYY-MM-DD), English and German. Layout and footer changes
  // do not count. Set it to the release day when the page copy changes (P1-WP-18).
  lastModified: string;
  lastModifiedDe: string;
}

export const PAGES: readonly SitePage[] = pagesData.pages;

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

// The language of a site path: /de/... is German, everything else English.
export function localeOfPath(path: string): Locale {
  return path === "/de/" || path.startsWith("/de/") ? "de" : DEFAULT_LOCALE;
}

export function pageById(id: string): SitePage {
  const page = PAGES.find((entry) => entry.id === id);
  if (!page) throw new Error(`no page "${id}" in content/pages.json`);
  return page;
}

// The page (in either language) at a site path, or undefined.
export function pageAtPath(path: string): SitePage | undefined {
  return PAGES.find(
    (entry) => entry.address === path || entry.addressDe === path,
  );
}

export function addressOf(id: string, locale: Locale): string {
  const page = pageById(id);
  return locale === "de" ? page.addressDe : page.address;
}

export function breadcrumbOf(id: string, locale: Locale): string[] {
  const page = pageById(id);
  return locale === "de"
    ? page.breadcrumbDe.map(fillAgencyTerm)
    : page.breadcrumb;
}

// The same page in another language: /challenges/ -> /de/recruiting-herausforderungen/ and back.
export function localized(path: string, locale: Locale): string {
  const page = pageAtPath(path);
  if (!page) throw new Error(`no page in content/pages.json at ${path}`);
  return locale === "de" ? page.addressDe : page.address;
}

// A page's canonical and its alternates in every language, for Next metadata (paths; metadataBase makes them
// absolute). x-default is the English page.
export function alternatesFor(id: string, locale: Locale) {
  const languages: Record<string, string> = {};
  for (const code of LOCALES) languages[code] = addressOf(id, code);
  languages["x-default"] = addressOf(id, DEFAULT_LOCALE);
  return { canonical: addressOf(id, locale), languages };
}

// Where the language switch leads. English carries ?lang=en, so a visitor whose browser prefers German keeps the
// English choice for the visit.
export function switchTargets(id: string): Record<Locale, string> {
  return {
    en: `${addressOf(id, "en")}?lang=en`,
    de: addressOf(id, "de"),
  };
}

// Runs on an English page, before it paints. A link's ?lang wins; otherwise the browser's language list
// (navigator.languages, the Accept-Language list, RFC 9110 §12.5.4) is matched by primary subtag (RFC 4647 §3.4
// lookup): the first entry that is English or German decides. A visitor who chose English stays on English pages for
// the visit. Other parameters (campaign tags) and the hash carry over. The redirect would hide the referring site, so
// its host name rides along as ?from= and the analytics visit start reads it (lib/analytics-registry.ts).
export function languageRedirectScript(id: string): string {
  const target = addressOf(id, "de");
  return `(function(){try{var T=${JSON.stringify(target)},q=new URLSearchParams(location.search),l=q.get("lang"),k="${LANGUAGE_CHOICE_KEY}",s=null,go=false;try{s=window.sessionStorage}catch(e){}if(l==="en"){if(s)s.setItem(k,"en");return}if(l==="de"){go=true}else{if(s&&s.getItem(k)==="en")return;var p=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""];for(var i=0;i<p.length;i++){var c=String(p[i]).toLowerCase().split(/[-_]/)[0];if(c==="en")return;if(c==="de"){go=true;break}}}if(!go)return;q.delete("lang");try{var f=new URL(document.referrer).hostname;if(f&&f!==location.hostname&&!q.has("from"))q.set("from",f)}catch(e){}var r=q.toString();location.replace(T+(r?"?"+r:"")+location.hash)}catch(e){}})();`;
}

// Runs on a German page: opening a German page ends an English choice made earlier in the visit.
export const GERMAN_PAGE_SCRIPT = `(function(){try{window.sessionStorage.removeItem("${LANGUAGE_CHOICE_KEY}")}catch(e){}})();`;
