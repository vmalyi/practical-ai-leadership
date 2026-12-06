// Types for the extracted challenge pages. One <id>.json per page, plus shared.json.
// Fields ending in `Html` hold inline markup (a, strong, em, br) as an HTML string.
// Internal links are already rewritten to final addresses; href="#" placeholders are not stored.

export interface ChallengePage {
  id: string; // last segment of the final address
  sourceFile: string; // designed file, e.g. "01-application-screening.html"
  finalAddress: string; // e.g. "/challenges/ai-application-screening/"
  meta: { title: string; description: string };
  headerButton: string; // label of the header button (href "#", link added later)
  hero: Hero;
  problem: Problem;
  why: Why;
  ba: BeforeAfter;
  works: Works;
  stack: Stack;
  how: How;
  who: Who;
  founder: Founder;
  faq: Faq;
  others: Others;
  ask: Ask;
  final: Final;
}

export interface Hero {
  crumbLabel: string; // last breadcrumb item (aria-current="page"); "Home" and "Recruitment challenges" are in shared.json
  h1: string;
  leadHtml: string; // contains a link on the two hard-to-fill-roles pages
  button: string; // href "#"
  audience: string;
  videoAriaLabel: string;
}

export interface Post {
  initials: string;
  name: string;
  role: string; // may be "" (empty <small>)
  text: string;
  url: string; // external LinkedIn URL, label "Source" is shared
}
export interface Problem {
  h2: string;
  carouselAriaLabel: string;
  posts: Post[];
}

export interface Step {
  h3: string;
  html: string;
}
export interface Why {
  h2: string;
  leadHtml: string | null;
  steps: Step[];
}

export interface BeforeAfterRow {
  before: string;
  afterHtml: string;
}
export interface BeforeAfter {
  h2: string;
  rows: BeforeAfterRow[];
}

export interface Works {
  h2: string;
  layout: "default" | "three";
  steps: Step[];
}

export interface StackBox {
  title: string;
  subtitle: string;
  main: boolean; // class "stack-box main"; true exactly when bullets exist
  bullets?: string[];
}
export type StackNode =
  ({ type: "box" } & StackBox) | { type: "column"; boxes: StackBox[] }; // div.stack-col with several stacked boxes
export interface Stack {
  h2: string;
  modifier: null | "main-last"; // class "stack stack-main-last": main box is last, no trailing arrow
  nodes: StackNode[]; // arrows ("→", aria-hidden) sit between consecutive nodes
}

export interface How {
  h2: string;
  steps: Step[];
}
export interface Who {
  h2: string;
  leadHtml: string | null;
  steps: Step[];
}

export interface Founder {
  h2: string;
  photo: { alt: string; width: string; height: string; src: string };
  paragraphsHtml: string[];
  signature: {
    name: string;
    role: string;
    linksHtml: string; // outerHTML of the third element: <a>About Viktor</a> or <span>two links</span>
  };
}

export interface Faq {
  h2: string;
  items: { q: string; aHtml: string }[];
}

export interface OtherCard {
  h3: string;
  textHtml: string;
  links: { href: string; label: string }[]; // label includes the trailing " →"
}
export interface Others {
  h2: string;
  cards: OtherCard[];
}

export interface Ask {
  h2: string;
  textHtml: string;
  draftUrl: string; // address found in the prompt in the source (old draft form)
  prompt: string; // plain prompt; the draft address is replaced by "{{PAGE_URL}}"
}

export interface Final {
  h2: string;
  leadHtml: string;
  button: string;
} // button href "#"

export interface Shared {
  constants: {
    crumbPrefix: [string, string][]; // [["Home","/"],["Recruitment challenges","/challenges/"]]
    videoPlayLabel: string;
    carouselPrevText: string;
    carouselNextText: string;
    carouselPrevAriaLabel: string;
    carouselNextAriaLabel: string;
    linkedinBadgeText: string;
    postSourceLabel: string;
    baHeadBefore: string;
    baHeadAfter: string;
    stackArrowText: string;
    askClaudeLabel: string;
    askChatgptLabel: string;
    askCopyLabel: string;
    stylesheets: [string, string][];
    inlineScripts: string[];
    otherMeta: Record<string, string>[];
  };
  headerTemplateHtml: string; // contains "{{HEADER_BUTTON_LABEL}}"
  footerHtml: string; // footer is a DOM child of section.final in the source
  nav: [string, string][];
  footerLinks: [string, string][];
  footerCopyright: string;
  addressTable: Record<string, string>;
}
