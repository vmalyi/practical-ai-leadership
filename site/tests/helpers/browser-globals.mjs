// A local, consented visit as the sanitizer sees it: a browser-like window, document and storage in Node.
export const TOKEN_PREFIX = "ph" + "c_";

export function storage() {
  const items = new Map();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, String(value)),
    removeItem: (key) => items.delete(key),
    keys: () => [...items.keys()],
  };
}

export function installBrowser({ pathname = "/", search = "" } = {}) {
  Object.assign(process.env, {
    NEXT_PUBLIC_PAL_DEPLOYMENT: "staging",
    NEXT_PUBLIC_PAL_POSTHOG_TOKEN: `${TOKEN_PREFIX}test_token_value`,
    NEXT_PUBLIC_PAL_POSTHOG_HOST: "https://eu.i.posthog.com",
    NEXT_PUBLIC_PAL_POSTHOG_UI_HOST: "https://eu.posthog.com",
  });
  globalThis.window = {
    location: {
      hostname: "staging.practical-ai-leadership.com",
      pathname,
      search,
      href: `https://staging.practical-ai-leadership.com${pathname}${search}`,
    },
    innerWidth: 1200,
    innerHeight: 800,
    localStorage: storage(),
    addEventListener() {},
    dispatchEvent() {},
  };
  globalThis.document = {
    documentElement: { scrollHeight: 2000, dataset: {} },
    referrer: "",
  };
  globalThis.localStorage = globalThis.window.localStorage;
}
