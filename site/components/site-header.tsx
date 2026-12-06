// SiteHeader: `div.top > header.site-header` of the design, without the Resources link.
//   <SiteHeader buttonLabel="Keep fake applicants out" bookingHref={url} bookingArea={area} />
// The header button is a BookingLink. Includes the MobileMenu and the scroll effect (HeaderScroll).
// Render it before <main>.
import Link from "next/link";
import { BookingLink } from "./booking-link";
import { HeaderScroll } from "./header-scroll";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader({
  buttonLabel,
  bookingHref,
  bookingArea,
}: {
  buttonLabel: string;
  bookingHref: string;
  bookingArea: string;
}) {
  return (
    <div className="top">
      <header className="site-header">
        <div className="container header-inner">
          <Link className="pal-logo" href="/">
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
          <nav className="pal-nav" aria-label="Main">
            <Link href="/challenges/">Recruitment challenges</Link>
            <Link href="/about/">About</Link>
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
