// SiteHeader: `div.top > header.site-header` of the design, without the Resources link.
//   <SiteHeader locale="en" pageId="about" buttonLabel="..." bookingHref={url} bookingArea={area} />
// The header button is a BookingLink. Includes the skip link, the language switch (P1-WP-12), the MobileMenu and the
// scroll effect (HeaderScroll). It opens with the page's language script, so render it first, before <main>.
import Link from "next/link";
import { addressOf, type Locale } from "@/lib/locales";
import { uiStrings } from "@/lib/ui-strings";
import { BookingLink } from "./booking-link";
import { HeaderScroll } from "./header-scroll";
import { LangSwitch, LanguageScript } from "./lang-switch";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader({
  locale = "en",
  pageId,
  buttonLabel,
  bookingHref,
  bookingArea,
}: {
  locale?: Locale;
  pageId: string;
  buttonLabel: string;
  bookingHref: string;
  bookingArea: string;
}) {
  const ui = uiStrings(locale);
  return (
    <div className="top">
      {/* Script and skip link sit inside .top, so a client-side page change scrolls to .top (the page's top). */}
      <LanguageScript locale={locale} pageId={pageId} />
      <a className="skip-link" href="#main">
        {ui.skipLink}
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="pal-logo" href={addressOf("home", locale)}>
            <svg
              width="28"
              height="28"
              viewBox="0 0 100 100"
              aria-hidden="true"
            >
              <g fill="#fff">
                <rect width="62" height="7" />
                <rect width="7" height="62" />
              </g>
              <g fill="#2F5BFF">
                <rect x="38" y="93" width="62" height="7" />
                <rect x="93" y="38" width="7" height="62" />
              </g>
            </svg>
            <span>
              Viktor Malyi<small>PRACTICAL AI LEADERSHIP</small>
            </span>
          </Link>
          <nav className="pal-nav" aria-label={ui.navMain}>
            <Link href={addressOf("challenges", locale)}>{ui.challenges}</Link>
            <Link href={addressOf("about", locale)}>{ui.about}</Link>
            <LangSwitch locale={locale} pageId={pageId} />
          </nav>
          <BookingLink
            className="button header-button"
            href={bookingHref}
            area={bookingArea}
            placement="header"
          >
            {buttonLabel}
          </BookingLink>
          <MobileMenu
            locale={locale}
            pageId={pageId}
            buttonLabel={buttonLabel}
            bookingHref={bookingHref}
            bookingArea={bookingArea}
          />
        </div>
      </header>
      <HeaderScroll />
    </div>
  );
}
