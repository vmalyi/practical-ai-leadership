// SiteFooter: the footer of the design, without the Resources link.
//   <section className="final ink" ...> ... <SiteFooter /> </section>
// It must be rendered INSIDE `section.final`, after `div.final-inner` (the CSS depends on it).
import Link from "next/link";
import { AnalyticsSettingsButton } from "@/components/analytics-settings-button";

export function SiteFooter() {
  return (
    <footer className="site-footer ink">
      <div className="container footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <Link className="pal-logo" href="/">
              <span>
                Viktor Malyi<small>PRACTICAL AI LEADERSHIP</small>
              </span>
            </Link>
          </div>
          <nav aria-label="Footer">
            <ul className="foot-links">
              <li>
                <Link className="fl" href="/challenges/">
                  Recruitment challenges
                </Link>
              </li>
              <li>
                <Link className="fl" href="/about/">
                  About
                </Link>
              </li>
              <li>
                <Link className="fl" href="/imprint/">
                  Imprint
                </Link>
              </li>
              <li>
                <Link className="fl" href="/privacy/">
                  Privacy
                </Link>
              </li>
              <li>
                <AnalyticsSettingsButton />
              </li>
            </ul>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Viktor Malyi. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
