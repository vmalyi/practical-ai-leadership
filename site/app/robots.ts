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
// Decision by the PAL session coordinator on 2026-12-07, under Viktor's request to make the website accessible for
// AI agents (P1-WP-16): meta-externalagent, CCBot, Bytespider, ElevenlabsCrawler and Reflectionbot moved here from
// the blocked list.
const trainingBots = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "meta-externalagent",
  "CCBot",
  "Bytespider",
  "ElevenlabsCrawler",
  "Reflectionbot",
];

// Link previews for shared posts.
const linkPreviewBots = ["LinkedInBot", "facebookexternalhit", "Twitterbot"];

// Scrapers, ad crawlers and SEO tools that bring no visitors.
const blockedBots = [
  "meta-externalads",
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
