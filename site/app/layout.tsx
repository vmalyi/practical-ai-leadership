import type { Metadata, Viewport } from "next";
import "./styles/site.css";
import "./styles/site2.css";
import "./styles/pal.css";
import "./styles/menu.css";
import "./styles/video.css";
import "./styles/consent.css";
import { AnalyticsConsentLoader } from "@/components/analytics-consent-loader";

export const metadata: Metadata = {
  metadataBase: new URL("https://practical-ai-leadership.com"),
  title: "Practical AI Leadership",
  // Placeholder until P1-WP-09 sets one description per page.
  description:
    "Practical AI leadership for in-house recruiting teams and recruitment agencies.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        {children}
        {/* P1-WP-07: the analytics consent loader, last child of <body>. */}
        <AnalyticsConsentLoader />
      </body>
    </html>
  );
}
