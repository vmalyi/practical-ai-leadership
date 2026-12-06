import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  {
    ignores: [".next/**", "out/**", "next-env.d.ts", "cloudflare-deploy/**"],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    // New in eslint-plugin-react-hooks 7 (with Next 16). Switched off, as on the reference stack.
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
    },
  },
];
export default config;
