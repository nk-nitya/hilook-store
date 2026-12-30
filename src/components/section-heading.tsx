import Link from "next/link";
import { AccentTitle } from "./accent-title";

/** Eyebrow + headline (with *italic* accent) + optional "View all" link, revealed on scroll. */
export function SectionHeading({
  eyebrow,
  title,
  href,
  center = false,
}: {
  eyebrow: string;
  title: string;
  href?: string;
  center?: boolean;
}) {
  if (center) {
    return (
      <div className="mb-10 text-center">
        <p data-reveal className="eyebrow">{eyebrow}</p>
        <h2 data-words className="mt-2 font-display text-4xl leading-tight sm:text-5xl"><AccentTitle text={title} split /></h2>
        <div className="ornament mt-4" aria-hidden>✦</div>
      </div>
    );
  }
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <p data-reveal className="eyebrow">{eyebrow}</p>
        <h2 data-words className="mt-2 font-display text-4xl leading-tight sm:text-5xl"><AccentTitle text={title} split /></h2>
      </div>
      {href && (
        <Link data-reveal href={href} className="group flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-700 [.on-dark_&]:text-gold-light">
          <span className="link-draw pb-0.5">View all</span>
          <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}
