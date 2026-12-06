"use client";
// HeroScroll: renders nothing. Toggles `.scrolled` on `.top` when the hero section has left the
// viewport upward. This is the header script of the designed challenges list, about, imprint and
// privacy pages: they observe `.hero` itself because their hero has no button (the shared
// HeaderScroll observes `.hero .button` and so does nothing there).
import { useEffect } from "react";

export function HeroScroll() {
  useEffect(() => {
    const top = document.querySelector(".top");
    const hero = document.querySelector(".hero");
    if (!top || !hero) return;
    const observer = new IntersectionObserver(([entry]) =>
      top.classList.toggle(
        "scrolled",
        !entry.isIntersecting && entry.boundingClientRect.top < 0,
      ),
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);
  return null;
}
