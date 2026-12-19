// Copyright year (P1-WP-17). The built HTML carries the build year, so a reader without JavaScript sees a valid year.
// In the browser, components/copyright-year.tsx sets the visitor's current year, so the year changes on 1 January with
// no new deploy. Every copyright year on the site is a <span data-copyright-year>: the footer and the imprint text.

export const COPYRIGHT_YEAR_ATTR = "data-copyright-year";

export function buildYear(): number {
  return new Date().getFullYear();
}

// The year shown in the browser: the visitor's year, but never earlier than the build year (a clock set in the past
// must not show an older year than the page was built with).
export function displayYear(built: number, now: Date = new Date()): number {
  return Math.max(built, now.getFullYear());
}

const COPYRIGHT_IN_HTML = /©(\s|&nbsp;)*\d{4}/g;

// Wraps the year after "©" in a legal-page HTML text in the year span, set to the build year. The approved words stay
// as written; only the year becomes a value. Throws when `required` and the text has no "© <year>".
export function markCopyrightYear(
  html: string,
  year: number,
  required: boolean,
): string {
  let found = 0;
  const out = html.replace(COPYRIGHT_IN_HTML, () => {
    found += 1;
    return `© <span ${COPYRIGHT_YEAR_ATTR}="">${year}</span>`;
  });
  if (required && found === 0)
    throw new Error('copyright year: no "© <year>" in the legal text');
  return out;
}
