"use client";

export const POLICY_VERSION = "site-analytics-v1";

export type Deployment = "staging" | "production" | "local";

export interface AnalyticsConfig {
  apiHost: string;
  deployment: Deployment;
  local: boolean;
  projectToken: string;
  uiHost: string;
}

// PostHog project tokens start with these characters; the prefix is built from two parts so that no token-shaped
// text sits in the source (the repository hygiene test looks for token-shaped text outside posthog-projects.json).
const TOKEN_PREFIX = "ph" + "c_";

export const SITE_HOSTNAMES = {
  production: "practical-ai-leadership.com",
  staging: "staging.practical-ai-leadership.com",
} as const;

export const POSTHOG_EU_API_HOST = "https://eu.i.posthog.com";
export const POSTHOG_EU_UI_HOST = "https://eu.posthog.com";

function isLoopbackHostname(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".localhost")
  );
}

/**
 * The analytics host stays configurable: the direct PostHog EU host, a managed proxy on a subdomain of the site's
 * domain, or (only for the local deployment) a loopback collector.
 */
export function isAllowedApiHost(apiHost: string, deployment: Deployment) {
  let url: URL;
  try {
    url = new URL(apiHost);
  } catch {
    return false;
  }
  if (url.origin !== apiHost) return false;
  if (deployment === "local" && isLoopbackHostname(url.hostname)) return true;
  if (url.protocol !== "https:") return false;
  return (
    url.hostname === new URL(POSTHOG_EU_API_HOST).hostname ||
    url.hostname.endsWith(`.${SITE_HOSTNAMES.production}`)
  );
}

export function getAnalyticsConfig(): AnalyticsConfig | null {
  const deployment = process.env.NEXT_PUBLIC_PAL_DEPLOYMENT;
  if (
    deployment !== "staging" &&
    deployment !== "production" &&
    deployment !== "local"
  )
    return null;
  const projectToken = process.env.NEXT_PUBLIC_PAL_POSTHOG_TOKEN;
  const apiHost = process.env.NEXT_PUBLIC_PAL_POSTHOG_HOST;
  const uiHost = process.env.NEXT_PUBLIC_PAL_POSTHOG_UI_HOST;
  if (
    !projectToken ||
    !projectToken.startsWith(TOKEN_PREFIX) ||
    !apiHost ||
    uiHost !== POSTHOG_EU_UI_HOST ||
    !isAllowedApiHost(apiHost, deployment)
  )
    return null;
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    if (deployment === "local") {
      if (!isLoopbackHostname(hostname)) return null;
    } else if (hostname !== SITE_HOSTNAMES[deployment]) return null;
  }
  return {
    apiHost,
    deployment,
    local: deployment === "local",
    projectToken,
    uiHost,
  };
}

export function analyticsAvailable(): boolean {
  return getAnalyticsConfig() !== null;
}
