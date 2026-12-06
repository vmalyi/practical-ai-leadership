"use client";

import { useEffect, useState } from "react";
import { analyticsAvailable } from "@/lib/analytics-config";
import {
  ANALYTICS_SETTINGS_EVENT,
  captureAnalyticsSettingsOpened,
} from "@/lib/analytics-events";
import { useConsentCopy } from "./analytics-consent-copy";

export function AnalyticsSettingsButton() {
  const [ready, setReady] = useState(false);
  const copy = useConsentCopy();
  useEffect(() => setReady(true), []);
  if (!ready || !analyticsAvailable()) return null;
  return (
    <button
      className="analytics-settings-button"
      data-analytics-control="analytics_settings"
      onClick={() => {
        captureAnalyticsSettingsOpened();
        document.documentElement.dataset.analyticsSettings = "1";
        window.dispatchEvent(new Event(ANALYTICS_SETTINGS_EVENT));
      }}
      type="button"
    >
      {copy.settings}
    </button>
  );
}
