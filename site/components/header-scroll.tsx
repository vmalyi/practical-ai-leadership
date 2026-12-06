"use client";
// HeaderScroll: renders nothing. Toggles `.scrolled` on `.top` when the hero `.button` has left
// the viewport upward (third inline script of the design). Used by SiteHeader; pages without a
// `.hero .button` keep the header as it is.
import { useEffect } from "react";

export function HeaderScroll() {
  useEffect(() => {
    const top = document.querySelector(".top");
    const heroButton = document.querySelector(".hero .button");
    if (!top || !heroButton) return;
    const observer = new IntersectionObserver(([entry]) =>
      top.classList.toggle(
        "scrolled",
        !entry.isIntersecting && entry.boundingClientRect.top < 0,
      ),
    );
    observer.observe(heroButton);
    return () => observer.disconnect();
  }, []);
  return null;
}
