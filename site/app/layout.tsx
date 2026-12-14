import type { Metadata, Viewport } from "next";
import "./styles/site.css";
import "./styles/site2.css";
import "./styles/pal.css";
import "./styles/menu.css";
import "./styles/video.css";
import "./styles/consent.css";
import "./styles/lang.css";
import "./styles/fonts.css";
import { preload } from "react-dom";
import { AnalyticsConsentLoader } from "@/components/analytics-consent-loader";

export const metadata: Metadata = {
  metadataBase: new URL("https://practical-ai-leadership.com"),
  title: "Practical AI Leadership",
  description:
    "Practical AI leadership for in-house recruiting teams and recruitment agencies.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const HERO_FONTS = [
  "/fonts/archivo-latin-800-normal.3eeuy_h3stxve.woff2",
  "/fonts/archivo-latin-400-normal.3ulrwo0hu78l8.woff2",
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // The hero headline (800) and lead (400) fonts load with the CSS, so the swap to Archivo comes before the first
  // paint more often. The size-matched fallback in styles/fonts.css keeps the layout when it does not.
  for (const file of HERO_FONTS)
    preload(file, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        {children}
        {/* P1-WP-07: the analytics consent loader, last child of <body>. */}
        <AnalyticsConsentLoader />
      </body>
    </html>
  );
}
