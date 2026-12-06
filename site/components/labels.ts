// Fixed UI labels shared by the client components. Same values as `constants` in content/shared.json
// (that file is large, so client components do not import it).
export const LABELS = {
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
} as const;

export const SITE_ORIGIN = "https://practical-ai-leadership.com";
