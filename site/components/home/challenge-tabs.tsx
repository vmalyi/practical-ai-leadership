"use client";
// ChallengeTabs: the home page's vertical tab list of challenges (`div.ch`, port of the design's
// 4th inline script). One tab is selected at a time (the first at the start); the other panes are
// `hidden`. The pane content is server-rendered and passed in, so the video tiles stay server components.
//   <ChallengeTabs ariaLabel="..." items={[{ label: "...", pane: <>...</> }]} />
import { useState, type ReactNode } from "react";

export function ChallengeTabs({
  ariaLabel,
  items,
}: {
  ariaLabel: string;
  items: { label: string; pane: ReactNode }[];
}) {
  const [selected, setSelected] = useState(0);
  return (
    <div
      className="ch"
      role="tablist"
      aria-orientation="vertical"
      aria-label={ariaLabel}
    >
      {items.map((item, index) => (
        <div className="ch-item" key={index}>
          <button
            className="ch-btn"
            type="button"
            role="tab"
            id={`cht${index}`}
            aria-controls={`chp${index}`}
            aria-selected={selected === index}
            onClick={() => setSelected(index)}
          >
            <span>{item.label}</span>
          </button>
          <div
            className="ch-pane"
            role="tabpanel"
            id={`chp${index}`}
            aria-labelledby={`cht${index}`}
            hidden={selected !== index}
          >
            {item.pane}
          </div>
        </div>
      ))}
    </div>
  );
}
