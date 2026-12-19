"use client";
// Copyright year in the browser (P1-WP-17). See lib/copyright-year.ts.
//   <CopyrightYear built={2026} />  the footer year: renders the build year, then the visitor's current year.
//   <CopyrightYearSync />            renders nothing; sets the year spans inside the legal text (imprint), which is
//                                    HTML from content/*.html and cannot hold a component. Mounted by LegalPage.
// Both run after hydration, so the server HTML and the first client render match.
import { useEffect, useState } from "react";
import { COPYRIGHT_YEAR_ATTR, displayYear } from "@/lib/copyright-year";

export function CopyrightYear({ built }: { built: number }) {
  const [year, setYear] = useState(built);
  useEffect(() => setYear(displayYear(built)), [built]);
  return <span data-copyright-year="">{year}</span>;
}

export function CopyrightYearSync() {
  useEffect(() => {
    for (const span of document.querySelectorAll(
      `.legal-sec [${COPYRIGHT_YEAR_ATTR}]`,
    )) {
      const built = Number(span.textContent);
      if (Number.isInteger(built))
        span.textContent = String(displayYear(built));
    }
  }, []);
  return null;
}
