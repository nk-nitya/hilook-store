"use client";
import { useEffect, useRef } from "react";

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<Turnstile> | null = null;

function loadTurnstile(): Promise<Turnstile> {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("no turnstile")));
    script.onerror = () => reject(new Error("turnstile did not load"));
    document.head.appendChild(script);
  }).catch((e) => {
    loading = null; // let the next try load it again
    throw e;
  });
  return loading;
}

export type BotCheckState = "checking" | "ready" | "failed";

/**
 * Cloudflare Turnstile: checks quietly that a person is using the form. Most
 * people never see it. It adds a hidden "cf-turnstile-response" box to the form
 * around it, which Supabase checks before it sends a login code. Each answer
 * works once, so a new check starts whenever `round` changes.
 */
export function BotCheck({ siteKey, round, onState }: { siteKey: string; round: unknown; onState: (state: BotCheckState) => void }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    let id: string | undefined;
    let api: Turnstile | undefined;
    const tell = (s: BotCheckState) => alive && onState(s);
    tell("checking");
    loadTurnstile()
      .then((t) => {
        if (!alive || !box.current) return;
        api = t;
        id = t.render(box.current, {
          sitekey: siteKey,
          appearance: "interaction-only",
          size: "flexible",
          callback: () => tell("ready"),
          "expired-callback": () => tell("checking"),
          "error-callback": () => tell("failed"),
        });
      })
      .catch(() => tell("failed"));
    return () => {
      alive = false;
      if (id) api?.remove(id);
    };
  }, [siteKey, round, onState]);

  return <div ref={box} />;
}
