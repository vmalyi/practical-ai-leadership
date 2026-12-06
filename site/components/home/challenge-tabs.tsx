"use client";
// ChallengeTabs: the home page's vertical tab list of challenges (`div.ch`, port of the design's
// 4th inline script). One tab is selected at a time (the first at the start); the other panes are
// `hidden`. ARIA: the buttons and panes follow the accordion pattern (button aria-expanded + labelled region),
// not tablist/tab/tabpanel: a tabpanel inside a tablist fails the Lighthouse audit aria-required-children, and
// the design's layout keeps each pane inside its `.ch-item`. menu.css restyles the selected button. The pane content is server-rendered and passed in, so the video tiles stay server components.
//   <ChallengeTabs ariaLabel="..." items={[{ label: "...", pane: <>...</> }]} />
import { useState, type ReactNode } from "react";
import { TabPaneStateContext } from "../tab-pane-state";

export function ChallengeTabs({
  ariaLabel,
  items,
}: {
  ariaLabel: string;
  items: { label: string; pane: ReactNode }[];
}) {
  const [selected, setSelected] = useState(0);
  // false until the visitor picks an item: the first tile is a click-to-start tile, later panes start at once.
  const [switched, setSwitched] = useState(false);
  return (
    <div className="ch" role="group" aria-label={ariaLabel}>
      {items.map((item, index) => (
        <div className="ch-item" key={index}>
          <button
            className="ch-btn"
            type="button"
            id={`cht${index}`}
            aria-controls={`chp${index}`}
            aria-expanded={selected === index}
            onClick={() => {
              if (index !== selected) setSwitched(true);
              setSelected(index);
            }}
          >
            <span>{item.label}</span>
          </button>
          <div
            className="ch-pane"
            role="region"
            id={`chp${index}`}
            aria-labelledby={`cht${index}`}
            hidden={selected !== index}
          >
            <TabPaneStateContext.Provider
              value={{ active: selected === index, switched }}
            >
              {item.pane}
            </TabPaneStateContext.Provider>
          </div>
        </div>
      ))}
    </div>
  );
}
