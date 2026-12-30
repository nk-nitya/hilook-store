"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { TAGLINE } from "@/lib/brand";
import { Mandala } from "./motion/mandala";

/** Adds "is-on" once the band scrolls into view, which starts its animation. */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

function Words({ text, base = 0, step = 0.09 }: { text: string; base?: number; step?: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className="tg-word" style={{ animationDelay: `${base + i * step}s` }}>
          {w}&nbsp;
        </span>
      ))}
    </>
  );
}

/** Gold words with a brush swash that draws itself underneath. */
function GoldWords({ text, base }: { text: string; base: number }) {
  return (
    <span className="relative inline-block">
      <span className="tg-gold"><Words text={text} base={base} /></span>
      <svg viewBox="0 0 300 24" preserveAspectRatio="none" className="tg-swash absolute -bottom-3 left-0 h-4 w-[92%] text-gold sm:h-5">
        <path d="M4 16 C 60 4, 140 4, 200 12 S 280 20, 296 8" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/**
 * Full-width burgundy ribbon shared by the tagline and "Our story", so the two
 * always look the same: jaali pattern, a slowly turning gold mandala, a gold
 * quote mark that pops in, words that rise one by one and a twinkling sparkle,
 * once scrolled into view.
 */
function Ribbon({ label, line, sign, title, children }: { label: string; line: string; sign: string; title: ReactNode; children?: ReactNode }) {
  const [ref, on] = useInView<HTMLElement>();
  return (
    <section ref={ref} aria-label={label} className={`tg ${on ? "is-on" : ""} relative mx-[calc(50%-50vw)] overflow-hidden bg-brand-800 px-4 py-16 text-center text-cream sm:py-20`}>
      <div aria-hidden className="pattern-jaali absolute inset-0 opacity-15" />
      <div aria-hidden className="absolute top-1/2 left-1/2 w-[620px] max-w-none -translate-x-1/2 -translate-y-1/2 text-gold/25">
        <Mandala className="w-full animate-spin-slow" />
      </div>
      <div className="relative">
        <span aria-hidden className="tg-quote tagline block text-7xl leading-none text-gold sm:text-8xl">&ldquo;</span>
        <p className="tagline relative -mt-6 inline-block text-4xl sm:text-6xl" aria-label={line}>
          <span aria-hidden className="tg-spark absolute -top-2 left-[22%] text-xl text-gold-light sm:text-2xl">✦</span>
          <span aria-hidden>{title}</span>
        </p>
        <div className="tg-rule mx-auto mt-8 flex w-64 items-center gap-3 text-gold" aria-hidden>
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold" />✦<span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold" />
        </div>
        <p className="tg-sign mt-4 text-[11px] font-semibold tracking-[0.4em] text-gold-light uppercase">{sign}</p>
        {children}
      </div>
    </section>
  );
}

/** The brand tagline "Say Hi to a New Look." */
export function TaglineBand() {
  return (
    <Ribbon label="Our promise" line={TAGLINE} sign="The Hi-Look promise" title={<><Words text="Say Hi to a" base={0.15} /><GoldWords text="New Look." base={0.5} /></>} />
  );
}

/** "Our story", in the same dress as the tagline. */
export function StoryBand() {
  return (
    <Ribbon
      label="Our story"
      line="Different ventures, one vision: quality, trust and progress."
      sign="Our story"
      title={<><span className="block"><Words text="Different ventures, one vision:" base={0.15} /></span><GoldWords text="quality, trust and progress." base={0.5} /></>}
    >
      <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-cream/80">
        From import and export to handcrafted lifestyle products, Hi-Look Overseas has grown on honest work and lasting relationships.
      </p>
      <Link href="/about" className="btn-light mt-8">Read our story</Link>
    </Ribbon>
  );
}
