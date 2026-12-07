"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { analyticsAvailable } from "@/lib/analytics-config";
import { ANALYTICS_SETTINGS_EVENT } from "@/lib/analytics-events";
import { pageLanguage, useConsentCopy } from "./analytics-consent-copy";

type ConsentState =
  | "loading"
  | "undecided"
  | "accepting"
  | "accepted"
  | "rejected"
  | "withdrawing"
  | "withdrawn"
  | "error";

export default function AnalyticsConsent() {
  const [state, setState] = useState<ConsentState>("loading");
  const [open, setOpen] = useState(false);
  const [settingsMode, setSettingsMode] = useState(false);
  const acceptRef = useRef<HTMLButtonElement>(null);
  const hasDecisionRef = useRef(false);
  const copy = useConsentCopy();

  useEffect(() => {
    if (!analyticsAvailable()) return;
    let active = true;
    const openSettings = () => {
      if (hasDecisionRef.current) {
        delete document.documentElement.dataset.analyticsSettings;
        setSettingsMode(true);
      }
      setOpen(true);
      requestAnimationFrame(() => acceptRef.current?.focus());
    };
    window.addEventListener(ANALYTICS_SETTINGS_EVENT, openSettings);
    const resume = async () => {
      const consentState = await import("@/lib/analytics-consent-state");
      const localChoice = consentState.readLocalChoice();
      if (localChoice === "accepted") {
        // A stored, unexpired Accept: PostHog starts now, without a banner.
        const analytics = await import("@/lib/analytics");
        const started = await analytics.startAnonymousAnalytics();
        if (!active) return;
        if (!started) {
          consentState.clearLocalChoice();
          delete document.documentElement.dataset.analyticsSettings;
          setState("undecided");
          setOpen(true);
          return;
        }
        hasDecisionRef.current = true;
        setState("accepted");
        if (document.documentElement.dataset.analyticsSettings === "1")
          openSettings();
        return;
      }
      if (localChoice) {
        hasDecisionRef.current = true;
        if (active) setState(localChoice);
        if (document.documentElement.dataset.analyticsSettings === "1")
          openSettings();
        return;
      }
      if (!active) return;
      delete document.documentElement.dataset.analyticsSettings;
      setState("undecided");
      setOpen(true);
    };
    void resume();
    return () => {
      active = false;
      window.removeEventListener(ANALYTICS_SETTINGS_EVENT, openSettings);
    };
  }, []);

  async function accept() {
    setState("accepting");
    const analytics = await import("@/lib/analytics");
    const started = await analytics.startAnonymousAnalytics();
    if (!started) {
      setState("error");
      setOpen(true);
      return;
    }
    const consentState = await import("@/lib/analytics-consent-state");
    consentState.writeLocalChoice("accepted");
    hasDecisionRef.current = true;
    setState("accepted");
    setOpen(false);
    setSettingsMode(false);
  }

  function reject() {
    void import("@/lib/analytics").then(({ stopAnalytics }) => stopAnalytics());
    void import("@/lib/analytics-consent-state").then(({ writeLocalChoice }) =>
      writeLocalChoice("rejected"),
    );
    hasDecisionRef.current = true;
    setState("rejected");
    setOpen(false);
    setSettingsMode(false);
  }

  async function withdraw() {
    setState("withdrawing");
    const analytics = await import("@/lib/analytics");
    analytics.stopAnalytics();
    const consentState = await import("@/lib/analytics-consent-state");
    consentState.writeLocalChoice("withdrawn");
    hasDecisionRef.current = true;
    setState("withdrawn");
    setOpen(false);
    setSettingsMode(false);
  }

  if (!analyticsAvailable() || state === "loading" || !open) return null;
  const enabled = state === "accepted" || state === "withdrawing";
  return (
    <div
      className={`analytics-consent-layer${settingsMode ? " settings-mode" : ""}`}
      onClick={(event) => {
        if (settingsMode && event.target === event.currentTarget) {
          setOpen(false);
          setSettingsMode(false);
        }
      }}
    >
      <aside
        aria-label={copy.region}
        aria-live="polite"
        className="analytics-consent"
      >
        <div>
          <strong>{copy.heading}</strong>
          <p>
            {copy.body}{" "}
            <Link
              data-analytics-control="privacy_link"
              href={pageLanguage() === "de" ? "/de/datenschutz/" : "/privacy/"}
            >
              {copy.privacy}
            </Link>
          </p>
          {state === "error" && (
            <p className="analytics-consent-error" role="alert">
              {copy.error}
            </p>
          )}
        </div>
        <div className="analytics-consent-actions">
          {enabled ? (
            <button
              className="button analytics-choice"
              disabled={state === "withdrawing"}
              onClick={() => void withdraw()}
              type="button"
            >
              {state === "withdrawing" ? copy.stopping : copy.reject}
            </button>
          ) : (
            <>
              <button
                className="button analytics-choice"
                data-analytics-control="analytics_accept"
                disabled={state === "accepting"}
                onClick={() => void accept()}
                ref={acceptRef}
                type="button"
              >
                {state === "accepting" ? copy.accepting : copy.accept}
              </button>
              <button
                className="button analytics-choice"
                data-analytics-control="analytics_reject"
                disabled={state === "accepting"}
                onClick={reject}
                type="button"
              >
                {copy.reject}
              </button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
