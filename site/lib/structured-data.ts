// JSON-LD builders. Pure functions: no file access, no React, no path aliases,
// so Node can import this file directly in tests. The thin loader that reads
// the content files lives in lib/structured-data-site.ts.

export type JsonLd = Record<string, unknown>;

export type PageInfo = {
  id: string;
  name: string;
  address: string;
  breadcrumb: string[];
};

// One FAQ entry as stored in content JSON. aHtml is trusted inline HTML with
// only <a href>, <strong> and <em>.
export type FaqItem = { q: string; aHtml: string };

// Everything a page graph needs. The loader fills it from the content files;
// tests pass fixtures.
export type SiteData = {
  origin: string;
  pages: PageInfo[];
  faq: Record<string, FaqItem[] | undefined>;
};

export const SITE_NAME = "Practical AI Leadership";
export const PERSON_NAME = "Viktor Malyi";
export const PERSON_JOB_TITLE =
  "Independent AI consultant for recruitment teams";
export const SERVICE_TYPE = "AI consulting for recruitment teams";
export const AUDIENCE_TYPE = "In-house TA teams and recruitment agencies";
// Profile addresses for sameAs. Empty until the founder confirms them.
export const SAME_AS: string[] = [];

const CONTEXT = "https://schema.org";
const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

// Plain text of an FAQ answer: tags removed, entities decoded, spaces collapsed.
export function htmlToText(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
      if (code[0] === "#") {
        const value =
          code[1] === "x" || code[1] === "X"
            ? parseInt(code.slice(2), 16)
            : parseInt(code.slice(1), 10);
        return Number.isFinite(value) ? String.fromCodePoint(value) : whole;
      }
      return NAMED_ENTITIES[code.toLowerCase()] ?? whole;
    })
    .replace(/\s+/g, " ")
    .trim();
}

const idOrganization = (origin: string) => `${origin}/#organization`;
const idWebsite = (origin: string) => `${origin}/#website`;
const idPerson = (origin: string) => `${origin}/about/#viktor-malyi`;

function findPage(data: SiteData, id: string): PageInfo {
  const page = data.pages.find((entry) => entry.id === id);
  if (!page) throw new Error(`no page with id "${id}"`);
  return page;
}

// Home, the intermediate labels (linked when a page carries that name) and the
// page itself. Home has no trail, so it returns null.
export function breadcrumbList(id: string, data: SiteData): JsonLd | null {
  const page = findPage(data, id);
  if (page.breadcrumb.length === 0) return null;
  const labelAddress = (label: string): string | undefined =>
    data.pages.find(
      (entry) =>
        entry.id !== id &&
        entry.breadcrumb.length === 1 &&
        entry.breadcrumb[0] === label,
    )?.address;
  const last = page.breadcrumb.length - 1;
  const trail = [
    { name: "Home", address: "/" },
    ...page.breadcrumb.map((name, index) => ({
      name,
      address: index === last ? page.address : labelAddress(name),
    })),
  ];
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    "@id": `${data.origin}${page.address}#breadcrumb`,
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      ...(crumb.address ? { item: `${data.origin}${crumb.address}` } : {}),
    })),
  };
}

export function faqPage(
  id: string,
  items: FaqItem[],
  data: SiteData,
): JsonLd | null {
  if (items.length === 0) return null;
  const page = findPage(data, id);
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    "@id": `${data.origin}${page.address}#faq`,
    url: `${data.origin}${page.address}`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: htmlToText(item.q),
      acceptedAnswer: { "@type": "Answer", text: htmlToText(item.aHtml) },
    })),
  };
}

const offer = (): JsonLd => ({
  "@type": "Offer",
  itemOffered: {
    "@type": "Service",
    serviceType: SERVICE_TYPE,
    audience: { "@type": "Audience", audienceType: AUDIENCE_TYPE },
  },
});

export function homeGraph(data: SiteData): JsonLd[] {
  const { origin } = data;
  return [
    {
      "@context": CONTEXT,
      "@type": "WebSite",
      "@id": idWebsite(origin),
      url: `${origin}/`,
      name: SITE_NAME,
      inLanguage: "en",
      publisher: { "@id": idOrganization(origin) },
    },
    {
      "@context": CONTEXT,
      "@type": "ProfessionalService",
      "@id": idOrganization(origin),
      name: SITE_NAME,
      url: `${origin}/`,
      // serviceType and audience belong to a Service, not to the business
      // itself (schema.org; the validator warns otherwise).
      makesOffer: offer(),
      founder: { "@id": idPerson(origin) },
    },
  ];
}

export function aboutGraph(data: SiteData): JsonLd[] {
  const { origin } = data;
  return [
    {
      "@context": CONTEXT,
      "@type": "Person",
      "@id": idPerson(origin),
      name: PERSON_NAME,
      jobTitle: PERSON_JOB_TITLE,
      url: `${origin}/about/`,
      worksFor: { "@id": idOrganization(origin) },
      ...(SAME_AS.length > 0 ? { sameAs: SAME_AS } : {}),
    },
    {
      "@context": CONTEXT,
      "@type": "ProfessionalService",
      "@id": idOrganization(origin),
      name: SITE_NAME,
      url: `${origin}/`,
      // serviceType and audience belong to a Service, not to the business
      // itself (schema.org; the validator warns otherwise).
      makesOffer: offer(),
      founder: { "@id": idPerson(origin) },
    },
  ];
}

const nonNull = (list: (JsonLd | null)[]): JsonLd[] =>
  list.filter((entry): entry is JsonLd => entry !== null);

// All JSON-LD objects for one page, in output order.
// home: site and organization, FAQ. about: person and organization,
// breadcrumb. Every other page: breadcrumb, FAQ if it has one.
// No VideoObject in release 1: the hero films are HTML animations, not video
// files, so there is nothing to mark up (P1-WP-09, deferred).
export function pageGraph(id: string, data: SiteData): JsonLd[] {
  findPage(data, id);
  const faqItems = data.faq[id];
  const faq = faqItems ? faqPage(id, faqItems, data) : null;
  if (id === "home") return [...homeGraph(data), ...nonNull([faq])];
  if (id === "about")
    return [...aboutGraph(data), ...nonNull([breadcrumbList(id, data)])];
  return nonNull([breadcrumbList(id, data), faq]);
}

// JSON for a script tag: "<" is escaped so no text can close the tag early.
export function serializeJsonLd(value: JsonLd): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
