// Lets node --test load the site's TypeScript files without a build step: Node strips the types itself (Node 22.18
// or newer), and this hook maps the "@/..." alias of the site's imports to site/... with the .ts extension.
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const site = fileURLToPath(new URL("../..", import.meta.url));

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const base = `${site}${specifier.slice(2)}`;
      const file = existsSync(`${base}.ts`) ? `${base}.ts` : `${base}.tsx`;
      return nextResolve(pathToFileURL(file).href, context);
    }
    return nextResolve(specifier, context);
  },
});
