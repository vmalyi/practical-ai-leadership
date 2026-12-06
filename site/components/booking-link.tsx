// BookingLink: a plain <a> to a Google Calendar booking page.
//   <BookingLink href={booking.url} area={booking.area} className="button">Label</BookingLink>
// `href` and `area` come from content/booking-links.json ({ area, url } per page id).
// It opens in the same tab (no target/rel): the booking page is the next step of the visit.
// `data-booking` carries the area (analytics will read it later; no analytics calls here).
import type { ReactNode } from "react";

export function BookingLink({
  href,
  area,
  className,
  children,
}: {
  href: string;
  area: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a className={className} href={href} data-booking={area}>
      {children}
    </a>
  );
}
