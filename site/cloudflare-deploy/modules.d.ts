// The site's TypeScript check (tsc over every .ts file under site/) does not install this folder's packages.
// These declarations keep that check green without them. Delete this file once tsconfig.json excludes
// cloudflare-deploy (as the reference stack does); with the packages installed their own types are better.
declare module "cf/config" {
  export function defineConfig<T>(
    configure: (ctx: { mode: string }) => T,
  ): (ctx: { mode: string }) => T;
}
declare module "wrangler/experimental-config" {
  export function defineWranglerConfig<T>(config: T): T;
}
