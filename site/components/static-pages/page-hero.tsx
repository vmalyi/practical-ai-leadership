// PageHero: `section.hero.ink` of the designed challenges list, about, imprint and privacy pages
// (breadcrumb, h1 and an optional lead). The breadcrumb is Home > <crumb>.
//   <PageHero crumb="About" h1="Viktor Malyi" leadHtml="..." />
import Link from "next/link";

const html = (value: string) => ({ __html: value });

export function PageHero({
  crumb,
  h1,
  leadHtml,
}: {
  crumb: string;
  h1: string;
  leadHtml?: string;
}) {
  return (
    <section className="hero ink" aria-labelledby="hero-title">
      <div className="container">
        <nav className="crumbs" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li aria-current="page">{crumb}</li>
          </ol>
        </nav>
        <h1 id="hero-title" dangerouslySetInnerHTML={html(h1)} />
        {leadHtml != null && (
          <p className="lead" dangerouslySetInnerHTML={html(leadHtml)} />
        )}
      </div>
    </section>
  );
}
