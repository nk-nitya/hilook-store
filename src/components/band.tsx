import type { ReactNode } from "react";

/**
 * Full-width coloured background behind a home page section. Product cards
 * and headings inside a dark band switch to light text (see .on-dark).
 */
export function Band({ bg, dark = false, slim = false, crochet = false, children }: { bg: string; dark?: boolean; slim?: boolean; crochet?: boolean; children: ReactNode }) {
  return (
    <section className={`relative mx-[calc(50%-50vw)] px-[calc(50vw-50%)] ${slim ? "py-8" : "py-16 sm:py-20"} ${dark ? "on-dark text-cream" : "on-tint"}`} style={{ backgroundColor: bg }}>
      <div aria-hidden className={`absolute inset-0 ${dark ? "pattern-craft opacity-15" : `${crochet ? "pattern-crochet-light" : "pattern-craft-light"} opacity-80`}`} />
      <div className="relative">{children}</div>
    </section>
  );
}
