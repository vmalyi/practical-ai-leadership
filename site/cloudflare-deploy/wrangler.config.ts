import { defineWranglerConfig } from "wrangler/experimental-config";

export default defineWranglerConfig({
  types: {
    generate: false,
  },
  // The static export of the site (site/out), seen from this folder.
  assetsDirectory: "../out",
});
