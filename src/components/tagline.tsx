"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AccentTitle } from "@/components/accent-title";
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

/**
 * Rounded burgundy panel shared by the tagline and "Our story", so the two are
 * the same shape, size and colour: a faint pattern and a slowly turning gold
 * mandala behind centred text.
 */
function Panel({ label, children }: { label: string; children: ReactNode }) {
  const [ref, on] = useInView<HTMLElement>();
  return (
    <section ref={ref} aria-label={label} className={`tg ${on ? "is-on" : ""} relative flex items-center justify-center overflow-hidden rounded-[2rem] bg-brand-800 px-5 py-14 text-center text-cream sm:min-h-[32rem] sm:px-12`}>
      <div aria-hidden className="pattern-jaali absolute inset-0 opacity-15" />
      <div aria-hidden className="absolute top-1/2 left-1/2 w-[620px] max-w-none -translate-x-1/2 -translate-y-1/2 text-gold/25">
        <Mandala className="w-full animate-spin-slow" />
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}

/**
 * The brand tagline "Say Hi to a New Look.": a gold quote mark that pops in,
 * words that rise one by one, a gold "New Look." with a brush swash that draws
 * itself and a twinkling sparkle, once scrolled into view.
 */
export function TaglinePanel() {
  return (
    <Panel label="Our promise">
      <span aria-hidden className="tg-quote tagline block text-7xl leading-none text-gold sm:text-8xl">&ldquo;</span>
      <p className="tagline relative -mt-6 inline-block text-4xl sm:text-6xl" aria-label={TAGLINE}>
        <span aria-hidden className="tg-spark absolute -top-2 left-[22%] text-xl text-gold-light sm:text-2xl">✦</span>
        <span aria-hidden>
          <Words text="Say Hi to a" base={0.15} />
          <span className="relative inline-block">
            <span className="tg-gold"><Words text="New Look." base={0.5} /></span>
            <svg viewBox="0 0 300 24" preserveAspectRatio="none" className="tg-swash absolute -bottom-3 left-0 h-4 w-[92%] text-gold sm:h-5">
              <path d="M4 16 C 60 4, 140 4, 200 12 S 280 20, 296 8" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </span>
        </span>
      </p>
      <div className="tg-rule mx-auto mt-8 flex w-64 items-center gap-3 text-gold" aria-hidden>
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold" />✦<span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold" />
      </div>
      <p className="tg-sign mt-4 text-[11px] font-semibold tracking-[0.4em] text-gold-light uppercase">The Hi-Look promise</p>
    </Panel>
  );
}

/** "Our story" in the same panel as the tagline. */
export function StoryPanel() {
  return (
    <Panel label="Our story">
      <p className="text-[11px] font-semibold tracking-[0.32em] text-gold-light uppercase">Our story</p>
      <p data-words className="mx-auto mt-5 max-w-3xl font-display text-3xl leading-tight sm:text-5xl [&_em]:text-gold-light">
        <AccentTitle split text="Different ventures, one vision: *quality, trust and progress.*" />
      </p>
      <div className="ornament mt-6" aria-hidden>✦</div>
      <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-cream/80">
        From import and export to handcrafted lifestyle products, Hi-Look Overseas has grown on honest work and lasting relationships.
      </p>
      <Link href="/about" className="btn-light mt-8">Read our story</Link>
    </Panel>
  );
}
