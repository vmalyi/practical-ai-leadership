// LangSwitch: the EN | DE links of a page to the same page in each language (P1-WP-12
//). Plain links, so the next page loads in full and its language script runs. English carries
// ?lang=en (lib/locales.ts switchTargets).
//   <LangSwitch locale="de" pageId="about" />
import {
  GERMAN_PAGE_SCRIPT,
  LOCALES,
  languageRedirectScript,
  switchTargets,
  type Locale,
} from "@/lib/locales";
import { uiStrings } from "@/lib/ui-strings";

export function LangSwitch({
  locale,
  pageId,
  className = "",
}: {
  locale: Locale;
  pageId: string;
  className?: string;
}) {
  const targets = switchTargets(pageId);
  return (
    <span
      className={`lang-switch ${className}`.trim()}
      role="group"
      aria-label={uiStrings(locale).languageSwitch}
    >
      {LOCALES.map((code) => (
        <a
          aria-current={code === locale ? "page" : undefined}
          className="lang-option"
          href={targets[code]}
          hrefLang={code}
          key={code}
          lang={code}
        >
          {code.toUpperCase()}
        </a>
      ))}
    </span>
  );
}

// The language script of a page: on an English page, the browser-language redirect to its German page; on a German
// page, the end of an English choice. Put it first inside the page, before the header.
export function LanguageScript({
  locale,
  pageId,
}: {
  locale: Locale;
  pageId: string;
}) {
  const script =
    locale === "en" ? languageRedirectScript(pageId) : GERMAN_PAGE_SCRIPT;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
