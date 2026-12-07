"use client";

import { lazy, Suspense, useEffect } from "react";
import {
  attachBookingClickTracking,
  attachControlClickTracking,
  attachVideoPlayTracking,
} from "@/lib/analytics-events";
import { dropFromParam, rememberVisitStart } from "@/lib/analytics-registry";

// Read where the visit started on the first page, before any lazy code.
rememberVisitStart();

const AnalyticsConsent = lazy(() => import("@/components/analytics-consent"));

// Mount once at the end of <body> in the root layout. The listeners only raise window events; nothing reaches
// PostHog until the visitor accepts and the analytics client runs.
export function AnalyticsConsentLoader() {
  useEffect(() => {
    dropFromParam();
    const detachVideo = attachVideoPlayTracking();
    const detachBooking = attachBookingClickTracking();
    const detachControls = attachControlClickTracking();
    return () => {
      detachVideo();
      detachBooking();
      detachControls();
    };
  }, []);
  return (
    <Suspense fallback={null}>
      <AnalyticsConsent />
    </Suspense>
  );
}
