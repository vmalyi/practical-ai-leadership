// Minimal Cloudflare REST v4 client shared by the snapshot writer (GET only) and stage_access.mjs.
// The token is only ever sent as a Bearer header and never appears in an error message.
export const API = "https://api.cloudflare.com/client/v4";
// Tests may point the writer at a local fake API; any other base is ignored, so the token cannot be sent elsewhere.
export const apiBase = (override) =>
  /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(override ?? "") ? override.replace(/\/$/, "") : API;

export function makeClient({ token, fetchImpl = fetch, base = API }) {
  if (!token) throw new Error("CLOUDFLARE_API_TOKEN is empty; run this through ops/cf-cli/cf_env.sh read");
  async function call(path, query = {}, write = null) {
    const url = new URL(`${base}${path}`);
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, String(value));
    let response;
    try {
      response = await fetchImpl(url, {
        method: write?.method ?? "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          ...(write ? { "Content-Type": "application/json" } : {}),
        },
        ...(write ? { body: JSON.stringify(write.payload) } : {}),
      });
    } catch (error) {
      throw new Error(`Cloudflare API ${path} failed: ${error.message}`);
    }
    let body;
    try {
      body = await response.json();
    } catch {
      throw new Error(`Cloudflare API ${path} returned a body that is not JSON (HTTP ${response.status})`);
    }
    if (!response.ok || body?.success !== true) {
      const detail = (body?.errors ?? []).map((e) => `${e.code ?? "?"} ${e.message ?? ""}`.trim()).join("; ");
      throw new Error(`Cloudflare API ${path} refused (HTTP ${response.status}) ${detail}`.trim());
    }
    return body;
  }
  return {
    get: async (path, query) => (await call(path, query)).result,
    // A write (POST, PUT). Only stage_access.mjs uses it; the snapshot writer never does.
    send: async (method, path, payload) => (await call(path, {}, { method, payload })).result,
    // All pages of a list endpoint.
    list: async (path, query = {}) => {
      const out = [];
      for (let page = 1; ; page += 1) {
        const body = await call(path, { ...query, page, per_page: 100 });
        if (!Array.isArray(body.result)) throw new Error(`Cloudflare API ${path} did not return a list`);
        out.push(...body.result);
        const pages = body.result_info?.total_pages ?? 1;
        if (page >= pages || body.result.length === 0) return out;
        if (page > 200) throw new Error(`Cloudflare API ${path} has too many pages`);
      }
    },
  };
}

