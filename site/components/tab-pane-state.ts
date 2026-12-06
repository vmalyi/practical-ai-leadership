"use client";
// TabPaneState: tells a demo tile inside a home challenge pane whether its pane is the open one and whether the
// visitor has switched items yet (components/home/challenge-tabs.tsx provides it, components/video-tile.tsx reads it).
// The first item's tile waits for a click. After the first switch, every pane that opens starts its film at once.
import { createContext } from "react";

export type TabPaneState = { active: boolean; switched: boolean };
export const TabPaneStateContext = createContext<TabPaneState | null>(null);
