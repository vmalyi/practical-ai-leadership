import type { MetadataRoute } from "next";
export const dynamic = "force-static";

// Search engines and AI answer engines: they cite and link this site.
const searchAndAnswerBots = [
  "Googlebot",
  "bingbot",
  "Applebot",
  "DuckDuckBot",
  "DuckAssistBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Bravebot",
  "YouBot",
  "ExaSearchBot",
  "LinkupBot",
  "ShapBot",
];

// Training crawlers and tokens: future models should know this site.
const trainingBots = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
];

// Link previews for shared posts.
const linkPreviewBots = ["LinkedInBot", "facebookexternalhit", "Twitterbot"];

// Scrapers, ad crawlers and SEO tools that bring no visitors.
const blockedBots = [
  "meta-externalagent",
  "meta-externalads",
  "Reflectionbot",
  "ElevenlabsCrawler",
  "Bytespider",
  "CCBot",
  "AwarioSmartBot",
  "AwarioRssBot",
  "Barkrowler",
  "SERankingBacklinksBot",
  "SpiderLing",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Content Signals (draft-romm-aipref-contentsignals): search, AI answers
      // and training may use the site.
      {
        userAgent: "*",
        allow: "/",
        other: { "Content-Signal": "search=yes, ai-input=yes, ai-train=yes" },
      },
      { userAgent: searchAndAnswerBots, allow: "/" },
      { userAgent: trainingBots, allow: "/" },
      { userAgent: linkPreviewBots, allow: "/" },
      { userAgent: blockedBots, disallow: "/" },
    ],
    sitemap: "https://practical-ai-leadership.com/sitemap.xml",
  };
}
