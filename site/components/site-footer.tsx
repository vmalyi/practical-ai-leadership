// SiteFooter: the footer of the design, without the Resources link.
//   <section className="final ink" ...> ... <SiteFooter locale="en" /> </section>
// It must be rendered INSIDE `section.final`, after `div.final-inner` (the CSS depends on it).
import Link from "next/link";
import { AnalyticsSettingsButton } from "@/components/analytics-settings-button";
import { CopyrightYear } from "@/components/copyright-year";
import { buildYear } from "@/lib/copyright-year";
import { addressOf, type Locale } from "@/lib/locales";
import { uiStrings } from "@/lib/ui-strings";

export function SiteFooter({ locale = "en" }: { locale?: Locale }) {
  const ui = uiStrings(locale);
  const links = [
    ["challenges", ui.challenges],
    ["about", ui.about],
    ["imprint", ui.imprint],
    ["privacy", ui.privacy],
  ] as const;
  return (
    <footer className="site-footer ink">
      <div className="container footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <Link className="pal-logo" href={addressOf("home", locale)}>
              <span>
                Viktor Malyi<small>PRACTICAL AI LEADERSHIP</small>
              </span>
            </Link>
          </div>
          <nav aria-label={ui.navFooter}>
            <ul className="foot-links">
              {links.map(([id, label]) => (
                <li key={id}>
                  <Link className="fl" href={addressOf(id, locale)}>
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <AnalyticsSettingsButton />
              </li>
            </ul>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>
            © <CopyrightYear built={buildYear()} /> Viktor Malyi. {ui.rights}
          </span>
        </div>
      </div>
    </footer>
  );
}
