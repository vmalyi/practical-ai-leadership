// PageHero: `section.hero.ink` of the designed challenges list, about, imprint and privacy pages
// (breadcrumb, h1 and an optional lead). The breadcrumb is Home > <crumb>.
//   <PageHero crumb="About" h1="Viktor Malyi" leadHtml="..." />
import Link from "next/link";
import { addressOf, type Locale } from "@/lib/locales";
import { uiStrings } from "@/lib/ui-strings";
import { HeroLead } from "../hero-lead";

const html = (value: string) => ({ __html: value });

export function PageHero({
  crumb,
  h1,
  leadHtml,
  locale = "en",
}: {
  locale?: Locale;
  crumb: string;
  h1: string;
  leadHtml?: string;
}) {
  return (
    <section className="hero ink" aria-labelledby="hero-title">
      <div className="container">
        <nav className="crumbs" aria-label={uiStrings(locale).breadcrumb}>
          <ol>
            <li>
              <Link href={addressOf("home", locale)}>
                {uiStrings(locale).home}
              </Link>
            </li>
            <li aria-current="page">{crumb}</li>
          </ol>
        </nav>
        <h1 id="hero-title" dangerouslySetInnerHTML={html(h1)} />
        {leadHtml != null && <HeroLead leadHtml={leadHtml} />}
      </div>
    </section>
  );
}
