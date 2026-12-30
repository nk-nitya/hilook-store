"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> keeps image costs at zero */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { HeroSlide } from "@/lib/hero";
import { AccentTitle, plainTitle } from "./accent-title";
import { ChevronLeft, ChevronRight } from "./icons";
import { Mandala } from "./motion/mandala";

/** Every banner stays this long, then the next one comes in (after the last, the first). */
const INTERVAL = 5000;

/**
 * Full-width hero under the navbar. Slides cross-fade; the active slide's
 * text rises in line by line and its picture slowly settles (Ken Burns).
 * It moves on by itself, also while the mouse rests on it; the pause button
 * stops it. Swipe, arrows and the numbered bars work too.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = slides.length;

  const goTo = useCallback((i: number) => setIndex(((i % n) + n) % n), [n]);

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setTimeout(() => goTo(index + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [index, paused, goTo, n]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="relative overflow-hidden"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) goTo(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {/* the grid cell stacks every slide on top of each other; the tallest sets the height */}
      <div className="grid">
        {slides.map((s, i) => {
          const active = i === index;
          const tone = s.dark ? "text-cream" : "text-ink";
          return (
            <div
              key={s.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}: ${s.eyebrow}`}
              aria-hidden={!active}
              inert={!active}
              className={`relative [grid-area:1/1] transition-opacity duration-1000 ease-out ${active ? "is-active z-10 opacity-100" : "z-0 opacity-0"}`}
              style={{ backgroundColor: s.bg }}
            >
              {/* layered backdrop: soft glow and a slow-turning mandala (on phones, right behind the picture) */}
              <div aria-hidden className="pointer-events-none absolute inset-0">
                <div className={`absolute inset-0 ${s.dark ? "bg-[radial-gradient(ellipse_at_75%_40%,rgba(227,208,177,0.22),transparent_60%)]" : "bg-[radial-gradient(ellipse_at_75%_40%,rgba(255,255,255,0.7),transparent_60%)]"}`} />
                <div className={`absolute top-44 left-1/2 w-[500px] max-w-none -translate-x-1/2 -translate-y-1/2 md:top-1/2 md:right-[2%] md:left-auto md:w-[760px] md:translate-x-0 ${s.dark ? "text-gold/35" : "text-brand-600/15"}`}>
                  <Mandala className="w-full animate-spin-slow" />
                </div>
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/10 to-transparent" />
              </div>

              <div className={`relative mx-auto grid max-w-7xl items-center gap-7 px-6 pt-8 pb-20 sm:px-10 md:gap-8 md:min-h-[min(78vh,640px)] md:grid-cols-[1.05fr_1fr] md:py-16 ${tone}`}>
                <div className="mx-auto max-w-xl text-center md:mx-0 md:text-left">
                  <p className={`hero-line flex items-center justify-center gap-3 text-[11px] md:justify-start font-semibold tracking-[0.32em] uppercase ${s.dark ? "text-gold-light" : "text-brand-600"}`}>
                    <span className={`h-px w-6 md:w-10 ${s.dark ? "bg-gold-light" : "bg-brand-600"}`} />
                    {s.eyebrow}
                    <span className={`h-px w-6 md:hidden ${s.dark ? "bg-gold-light" : "bg-brand-600"}`} />
                  </p>
                  {i === 0 ? (
                    <h1 className="hero-line mt-3 font-display text-[clamp(1.7rem,8.3vw,2.1rem)] leading-[1.08] text-balance md:mt-5 md:text-6xl md:leading-[1.02] lg:text-7xl"><AccentTitle text={s.title} /></h1>
                  ) : (
                    <h2 className="hero-line mt-3 font-display text-[clamp(1.7rem,8.3vw,2.1rem)] leading-[1.08] text-balance md:mt-5 md:text-6xl md:leading-[1.02] lg:text-7xl"><AccentTitle text={s.title} /></h2>
                  )}
                  <p className={`hero-line mx-auto mt-3 max-w-xs text-[15px] leading-snug text-balance md:mx-0 md:mt-5 md:max-w-md md:text-lg md:leading-relaxed ${s.dark ? "text-cream/80" : "text-muted"}`}>{s.text}</p>
                  <div className="hero-line mt-5 flex flex-wrap justify-center gap-3 md:mt-8 md:justify-start">
                    <Link href={s.href} className={s.dark ? "btn-light" : "btn"}>{s.cta}</Link>
                    <Link href="/search" className={s.dark ? "btn-ghost-light" : "btn-outline"}>Browse all</Link>
                  </div>
                </div>

                {/* arched picture with a gold outline, plus a small floating round one */}
                <div className="relative order-first mx-auto w-[58%] max-w-[250px] md:order-none md:w-full md:max-w-[420px]">
                  <div className={`absolute -inset-2 arch border ${s.dark ? "border-gold/60" : "border-brand-600/30"} md:-inset-4 md:translate-x-4 md:-translate-y-1`} />
                  <div className="relative aspect-[4/5] overflow-hidden arch shadow-[0_30px_60px_-25px_rgba(0,0,0,0.55)]">
                    {s.soon ? (
                      <span aria-hidden className="absolute inset-0 isolate bg-brand-600">
                        <img src={s.images[0]} alt="" className="h-full w-full scale-110 object-cover opacity-60 mix-blend-multiply blur-[6px] grayscale md:blur-[16px]" />
                      </span>
                    ) : (
                      <img
                        src={s.images[0]}
                        alt={plainTitle(s.title)}
                        loading={i === 0 ? "eager" : "lazy"}
                        fetchPriority={i === 0 ? "high" : "auto"}
                        className="kenburns h-full w-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-white/10" />
                  </div>
                  {!s.soon && (
                    <div className="animate-float absolute -bottom-3 -left-9 md:-bottom-6 aspect-square w-[34%] overflow-hidden rounded-full shadow-2xl ring-4 ring-cream/90 md:-left-12 md:ring-[6px]">
                      <img src={s.images[1]} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <div className="absolute inset-x-0 bottom-5 z-20">
          <div className={`mx-auto flex max-w-7xl items-center gap-4 px-6 sm:px-10 ${slides[index].dark ? "text-cream" : "text-ink"}`}>
            <span className="font-serif text-lg tabular-nums italic">
              {String(index + 1).padStart(2, "0")}<span className="opacity-50"> / {String(n).padStart(2, "0")}</span>
            </span>
            <div className="flex flex-1 gap-2 sm:max-w-xs">
              {slides.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index}
                  className="group relative h-6 flex-1"
                >
                  <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-current/25">
                    <span
                      key={i === index ? `on-${index}` : "off"}
                      className="absolute inset-y-0 left-0 bg-current"
                      style={
                        i === index
                          ? { width: "100%", transformOrigin: "left", animation: paused ? "none" : `grow ${INTERVAL}ms linear both` }
                          : { width: i < index ? "100%" : "0%" }
                      }
                    />
                  </span>
                </button>
              ))}
            </div>
            <div className="ml-auto flex gap-2">
              <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play banners" : "Pause banners"} className="grid h-9 w-9 place-items-center rounded-full border border-current/30 transition hover:scale-105 hover:bg-current/10 md:h-11 md:w-11">
                <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 fill-current">{paused ? <path d="M7 4.5v15l12-7.5z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}</svg>
              </button>
              <button type="button" onClick={() => goTo(index - 1)} aria-label="Previous slide" className="hidden md:grid h-11 w-11 place-items-center rounded-full border border-current/30 transition hover:scale-105 hover:bg-current/10">
                <ChevronLeft />
              </button>
              <button type="button" onClick={() => goTo(index + 1)} aria-label="Next slide" className="hidden md:grid h-11 w-11 place-items-center rounded-full border border-current/30 transition hover:scale-105 hover:bg-current/10">
                <ChevronRight />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
