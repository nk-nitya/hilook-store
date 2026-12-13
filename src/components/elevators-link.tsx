"use client";
/* eslint-disable @next/next/no-img-element -- the logo is served by the elevators site itself */
import { useState } from "react";
import { ELEVATORS_LOGO, ELEVATORS_URL } from "@/lib/brand";

/**
 * "Visit website" card for Hi-Look Elevators. Shows that site's own logo
 * (loaded from their server); if it ever fails to load, the button simply
 * shows the name instead.
 */
export function ElevatorsLink({ className = "" }: { className?: string }) {
  const [logoOk, setLogoOk] = useState(true);
  return (
    <a
      href={ELEVATORS_URL}
      target="_blank"
      rel="noopener"
      className={`group inline-flex items-center gap-4 rounded-2xl border border-stone-200 bg-white py-3 pr-3 pl-4 shadow-[0_12px_30px_-20px_rgba(74,28,39,0.45)] transition duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[0_18px_36px_-20px_rgba(74,28,39,0.55)] ${className}`}
    >
      {logoOk ? (
        <img src={ELEVATORS_LOGO} alt="Hi-Look Elevators" className="h-10 w-auto max-w-40 object-contain" loading="lazy" onError={() => setLogoOk(false)} />
      ) : (
        <span className="font-semibold text-brand-700">Hi-Look Elevators</span>
      )}
      <span className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold tracking-wide text-white transition group-hover:bg-brand-700">
        Visit website
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
          <path d="M7 17L17 7" /><path d="M8 7h9v9" />
        </svg>
      </span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
