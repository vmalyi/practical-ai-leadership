"use client";

export type NamedEvent =
  | "booking_link_opened"
  | "landing_cta_clicked"
  | "ask_ai_prompt_opened"
  | "demo_video_opened"
  | "analytics_settings_opened";

export type SafeProperties = Record<string, boolean | number | string>;

export const ANALYTICS_EVENT = "pal:analytics-event";
// Fired once analytics runs (after consent); the root element carries
// data-analytics="on" while it does, so a page can send its view event late.
export const ANALYTICS_READY = "pal:analytics-ready";
// Fired by the footer button; the consent panel listens for it.
export const ANALYTICS_SETTINGS_EVENT = "pal:analytics-settings";
// Fired on window when a visitor opens a demo video tile on the home page (never by an autoplaying hero film):
// detail { film } (a slug).
export const VIDEO_PLAY_EVENT = "pal:video-play";

// The assistants an "ask your AI" prompt can open; one list for the schema check, the sanitizer and the call sites.
export const ASK_AI_ASSISTANTS = [
  "chatgpt",
  "claude",
  "perplexity",
  "gemini",
] as const;
export type AskAiAssistant = (typeof ASK_AI_ASSISTANTS)[number];

// Where a booking, call-to-action or ask-your-AI control sits on a page.
export const PLACEMENTS = [
  "header",
  "hero",
  "section",
  "card",
  "faq",
  "final",
  "footer",
] as const;
export type Placement = (typeof PLACEMENTS)[number];

export const LANDING_DESTINATIONS = ["booking", "challenges"] as const;
export type LandingDestination = (typeof LANDING_DESTINATIONS)[number];

export const FILM_SLUG = /^[a-z0-9-]{1,64}$/;

export function whenAnalyticsReady(callback: () => void): () => void {
  if (document.documentElement.dataset.analytics === "on") {
    callback();
    return () => {};
  }
  const listener = () => callback();
  window.addEventListener(ANALYTICS_READY, listener, { once: true });
  return () => window.removeEventListener(ANALYTICS_READY, listener);
}

export function captureEvent(
  event: NamedEvent,
  properties: SafeProperties = {},
): void {
  window.dispatchEvent(
    new CustomEvent(ANALYTICS_EVENT, { detail: { event, properties } }),
  );
}

function isPlacement(value: unknown): value is Placement {
  return (PLACEMENTS as readonly unknown[]).includes(value);
}

export function captureBookingLinkOpened(placement: Placement): void {
  captureEvent("booking_link_opened", { placement });
}

export function captureLandingCtaClicked(
  destination: LandingDestination,
  placement: Placement,
): void {
  captureEvent("landing_cta_clicked", { destination, placement });
}

export function captureAskAiPromptOpened(
  assistant: AskAiAssistant,
  placement: Placement,
): void {
  captureEvent("ask_ai_prompt_opened", { assistant, placement });
}

export function captureDemoVideoOpened(film: string): void {
  if (!FILM_SLUG.test(film)) return;
  captureEvent("demo_video_opened", { film });
}

export function captureAnalyticsSettingsOpened(): void {
  captureEvent("analytics_settings_opened", {});
}

function filmFrom(event: Event): string | null {
  const detail = (event as CustomEvent<{ film?: unknown } | null>).detail;
  if (detail && typeof detail.film === "string") return detail.film;
  const target = event.target;
  if (target instanceof Element) {
    const holder = target.closest<HTMLElement>("[data-video]");
    if (holder?.dataset.video) return holder.dataset.video;
  }
  return null;
}

/** Listens for a visitor opening a demo video tile and sends demo_video_opened with the film slug only. */
export function attachVideoPlayTracking(): () => void {
  const listener = (event: Event) => {
    const film = filmFrom(event);
    if (film !== null) captureDemoVideoOpened(film);
  };
  // The video tile dispatches on window; a bubbling event from an element reaches window too.
  window.addEventListener(VIDEO_PLAY_EVENT, listener);
  return () => window.removeEventListener(VIDEO_PLAY_EVENT, listener);
}

/**
 * Booking links carry data-booking="<area>" (the site build). One click listener on document sends
 * booking_link_opened with the link's placement (data-placement, one of PLACEMENTS); the area is not sent.
 */
export function attachBookingClickTracking(): () => void {
  const listener = (event: MouseEvent) => {
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-booking]")
        : null;
    if (!link) return;
    const placement = link.dataset.placement;
    captureBookingLinkOpened(isPlacement(placement) ? placement : "section");
  };
  document.addEventListener("click", listener, { capture: true });
  return () =>
    document.removeEventListener("click", listener, { capture: true });
}

function isAskAiAssistant(value: unknown): value is AskAiAssistant {
  return (ASK_AI_ASSISTANTS as readonly unknown[]).includes(value);
}

function isLandingDestination(value: unknown): value is LandingDestination {
  return (LANDING_DESTINATIONS as readonly unknown[]).includes(value);
}

function closestWith(event: MouseEvent, selector: string): HTMLElement | null {
  return event.target instanceof Element
    ? event.target.closest<HTMLElement>(selector)
    : null;
}

/**
 * Ask-your-AI links carry data-ask-ai="<assistant>" (one of ASK_AI_ASSISTANTS) and call-to-action links carry
 * data-cta="<destination>" (one of LANDING_DESTINATIONS), both with an optional data-placement. One click listener
 * sends ask_ai_prompt_opened or landing_cta_clicked; unknown values send nothing. The prompt text is never sent.
 */
export function attachControlClickTracking(): () => void {
  const listener = (event: MouseEvent) => {
    const askAi = closestWith(event, "[data-ask-ai]");
    if (askAi) {
      const assistant = askAi.dataset.askAi;
      if (isAskAiAssistant(assistant))
        captureAskAiPromptOpened(
          assistant,
          isPlacement(askAi.dataset.placement)
            ? askAi.dataset.placement
            : "section",
        );
      return;
    }
    const cta = closestWith(event, "[data-cta]");
    if (cta && !cta.closest("[data-booking]")) {
      const destination = cta.dataset.cta;
      if (isLandingDestination(destination))
        captureLandingCtaClicked(
          destination,
          isPlacement(cta.dataset.placement)
            ? cta.dataset.placement
            : "section",
        );
    }
  };
  document.addEventListener("click", listener, { capture: true });
  return () =>
    document.removeEventListener("click", listener, { capture: true });
}
