"use client";
// MobileMenu: the "Menu" button (visible below 900 px through existing CSS) as a disclosure.
//   <MobileMenu buttonLabel="..." bookingHref="..." bookingArea="..." />
// Renders `button.menu-btn` plus a panel (`hidden` while closed) with the nav links and the
// page's booking button. Escape closes the panel and returns focus to the button.
// Place it inside `.header-inner`, after the header button (SiteHeader does this).
// Styles: app/styles/menu.css.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookingLink } from "./booking-link";

export function MobileMenu({
  buttonLabel,
  bookingHref,
  bookingArea,
}: {
  buttonLabel: string;
  bookingHref: string;
  bookingArea: string;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        ref={button}
        className="menu-btn"
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu-panel"
        onClick={() => setOpen((value) => !value)}
      >
        Menu
      </button>
      <div id="mobile-menu-panel" className="menu-panel" hidden={!open}>
        <div className="container">
          <nav aria-label="Menu">
            <Link href="/challenges/">Recruitment challenges</Link>
            <Link href="/about/">About</Link>
          </nav>
          <BookingLink
            className="button"
            href={bookingHref}
            area={bookingArea}
            placement="header"
          >
            {buttonLabel}
          </BookingLink>
        </div>
      </div>
    </>
  );
}
