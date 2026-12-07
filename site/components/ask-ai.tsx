"use client";
// AskAi: the "ask your AI assistant" section.
//   <AskAi h2="..." textHtml="..." prompt={ask.prompt} pageUrl="https://practical-ai-leadership.com/challenges/x/" />
// `prompt` contains the placeholder {{PAGE_URL}}; it is replaced by `pageUrl` here, and the four carriers
// (Claude link, its app link in data-app, ChatGPT link, data-prompt) all come from that one string.
// Click behaviour of the design: the Claude link tries the app (claude://) and falls back to the web link
// after 1.5 s if the page kept focus; "Copy the prompt" copies the prompt and shows "Copied" for 1.8 s.
import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { Locale } from "@/lib/locales";
import { uiStrings } from "@/lib/ui-strings";

export function AskAi({
  h2,
  textHtml,
  prompt,
  pageUrl,
  locale = "en",
}: {
  h2: string;
  textHtml: string;
  prompt: string;
  pageUrl: string;
  locale?: Locale;
}) {
  const LABELS = uiStrings(locale);
  const text = prompt.replaceAll("{{PAGE_URL}}", pageUrl);
  const query = encodeURIComponent(text);
  const claudeWeb = `https://claude.ai/new?q=${query}`;
  const claudeApp = `claude://claude.ai/new?q=${query}`;
  const chatgpt = `https://chatgpt.com/?prompt=${query}`;

  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const openClaude = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    let left = false;
    const markLeft = () => {
      left = true;
    };
    window.addEventListener("blur", markLeft, { once: true });
    document.addEventListener("visibilitychange", markLeft, { once: true });
    window.location.href = claudeApp;
    window.setTimeout(() => {
      if (!left) window.open(claudeWeb, "_blank", "noopener");
    }, 1500);
  };

  const done = () => {
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };
  const copy = () => {
    const fallback = () => {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
      } catch {
        // The label still changes, as in the design.
      }
      area.remove();
      done();
    };
    if (navigator.clipboard)
      navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  };

  return (
    <section className="ask-ai" aria-labelledby="ask-title">
      <div className="container ask-inner">
        <h2 id="ask-title">{h2}</h2>
        <p dangerouslySetInnerHTML={{ __html: textHtml }} />
        <p className="ask-links">
          <a
            className="ask-claude"
            data-ask-ai="claude"
            href={claudeWeb}
            data-app={claudeApp}
            target="_blank"
            rel="noopener"
            onClick={openClaude}
          >
            {LABELS.askClaude}
          </a>
          <a
            href={chatgpt}
            data-ask-ai="chatgpt"
            target="_blank"
            rel="noopener"
          >
            {LABELS.askChatgpt}
          </a>
          <button
            type="button"
            className="ask-copy"
            data-prompt={text}
            onClick={copy}
          >
            {copied ? LABELS.askCopied : LABELS.askCopy}
          </button>
        </p>
      </div>
    </section>
  );
}
