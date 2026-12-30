import type { ReactNode } from "react";
import { Doily } from "./doily";

/**
 * Full-width coloured background behind a home page section. Product cards
 * and headings inside a dark band switch to light text (see .on-dark).
 */
export function Band({ bg, dark = false, slim = false, children }: { bg: string; dark?: boolean; slim?: boolean; children: ReactNode }) {
  return (
    <section className={`relative mx-[calc(50%-50vw)] px-[calc(50vw-50%)] ${slim ? "py-8" : "py-16 sm:py-20"} ${dark ? "on-dark text-cream" : "on-tint"}`} style={{ backgroundColor: bg }}>
      <div aria-hidden className={`absolute inset-0 ${dark ? "pattern-jaali opacity-15" : "pattern-jaali-light opacity-80"}`} />
      <div className="relative">{children}</div>
    </section>
  );
}

/** A crocheted edge: scallops in the neighbouring section's colour with a stitched trim. */
function LaceEdge({ id, fill, className }: { id: string; fill: string; className: string }) {
  return (
    <svg aria-hidden className={`absolute inset-x-0 h-9 w-full ${className}`}>
      <defs>
        <pattern id={id} width="48" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 0H48V4A24 17 0 0 1 0 4Z" fill={fill} />
          <g fill="none" stroke="#46233f" strokeLinecap="round">
            <path d="M0 9A24 19 0 0 0 48 9" strokeOpacity=".55" strokeWidth="1.4" strokeDasharray="4 3.5" />
            <circle cx="24" cy="32" r="2" strokeOpacity=".6" strokeWidth="1.2" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="36" fill={`url(#${id})`} />
    </svg>
  );
}

/** White section with crochet lace along both edges and a doily peeking in from each side. */
export function LaceBand({ above, below, children }: { above: string; below: string; children: ReactNode }) {
  return (
    <section className="relative mx-[calc(50%-50vw)] overflow-hidden bg-white px-[calc(50vw-50%)] py-20 sm:py-28">
      <LaceEdge id="lace-top" fill={above} className="top-0" />
      <LaceEdge id="lace-bottom" fill={below} className="bottom-0 rotate-180" />
      <div aria-hidden className="absolute top-1/2 left-0 w-72 -translate-x-1/2 -translate-y-1/2 text-[#46233f]/35 sm:w-[25rem]"><Doily className="w-full" /></div>
      <div aria-hidden className="absolute top-1/2 right-0 w-72 translate-x-1/2 -translate-y-1/2 text-[#46233f]/35 sm:w-[25rem]"><Doily className="w-full" /></div>
      <div className="relative">{children}</div>
    </section>
  );
}
