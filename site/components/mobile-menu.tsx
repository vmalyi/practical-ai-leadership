"use client";
// MobileMenu: the "Menu" button (visible below 900 px through existing CSS) as a disclosure.
//   <MobileMenu buttonLabel="..." bookingHref="..." bookingArea="..." />
// Renders `button.menu-btn` plus a panel (`hidden` while closed) with the nav links and the
// page's booking button. Escape closes the panel and returns focus to the button.
// Place it inside `.header-inner`, after the header button (SiteHeader does this).
// Styles: app/styles/menu.css.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { addressOf, type Locale } from "@/lib/locales";
import { uiStrings } from "@/lib/ui-strings";
import { BookingLink } from "./booking-link";
import { LangSwitch } from "./lang-switch";

export function MobileMenu({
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
        {ui.menu}
      </button>
      <div id="mobile-menu-panel" className="menu-panel" hidden={!open}>
        <div className="container">
          <nav aria-label={ui.menu}>
            {/* First in the panel: the consent banner can cover the lower part of a phone screen until the visitor
                chooses, and the switch must stay reachable (P1-WP-12). */}
            <LangSwitch locale={locale} pageId={pageId} />
            <Link href={addressOf("challenges", locale)}>{ui.challenges}</Link>
            <Link href={addressOf("about", locale)}>{ui.about}</Link>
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
