"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> keeps image costs at zero */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { HeroSlide } from "@/lib/hero";
import { ChevronLeft, ChevronRight } from "./icons";

/** Full-width slideshow under the navbar. Swipe, arrows, dots, or it moves every 6 seconds. */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((i: number) => {
    const el = track.current;
    if (!el) return;
    const n = el.children.length;
    const next = ((i % n) + n) % n;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  }, []);

  // Keep the dots in sync when the shopper swipes.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => goTo(index + 1), 6000);
    return () => clearInterval(t);
  }, [index, paused, goTo, slides.length]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div ref={track} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
        {slides.map((s, i) => (
          <div
            key={s.title}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}: ${s.eyebrow}`}
            className="w-full shrink-0 snap-start"
            style={{ backgroundColor: s.bg }}
          >
            <div className={`mx-auto grid max-w-7xl items-center gap-6 px-6 py-10 sm:px-10 md:grid-cols-[1fr_1.1fr] md:py-14 lg:py-16 ${s.dark ? "text-cream" : "text-ink"}`}>
              <div className="max-w-lg">
                <p className={`text-xs font-semibold tracking-[0.22em] uppercase ${s.dark ? "text-gold-light" : "text-brand-600"}`}>{s.eyebrow}</p>
                {i === 0 ? (
                  <h1 className="mt-3 font-display text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">{s.title}</h1>
                ) : (
                  <h2 className="mt-3 font-display text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">{s.title}</h2>
                )}
                <p className={`mt-4 text-base sm:text-lg ${s.dark ? "text-cream/80" : "text-muted"}`}>{s.text}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href={s.href} tabIndex={i === index ? 0 : -1} className={s.dark ? "btn-light" : "btn"}>{s.cta}</Link>
                  <Link
                    href="/search"
                    tabIndex={i === index ? 0 : -1}
                    className={`inline-flex items-center rounded-full border px-5 py-2.5 text-sm font-semibold transition ${s.dark ? "border-cream/40 hover:bg-white/10" : "border-ink/20 hover:bg-white/60"}`}
                  >
                    Browse all
                  </Link>
                </div>
              </div>
              <div className="relative mx-auto hidden aspect-[5/4] w-full max-w-xl sm:block">
                <img src={s.images[0]} alt="" loading={i === 0 ? "eager" : "lazy"} className="absolute top-0 left-[18%] w-[62%] rounded-3xl shadow-2xl ring-4 ring-white/70" />
                <img src={s.images[1]} alt="" loading="lazy" className="absolute bottom-0 left-0 w-[40%] -rotate-6 rounded-3xl shadow-xl ring-4 ring-white/70" />
                <img src={s.images[2]} alt="" loading="lazy" className="absolute right-0 bottom-[6%] w-[36%] rotate-6 rounded-3xl shadow-xl ring-4 ring-white/70" />
              </div>
              <img src={s.images[0]} alt="" className="mx-auto w-1/2 max-w-[220px] rounded-3xl shadow-xl sm:hidden" loading={i === 0 ? "eager" : "lazy"} />
            </div>
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <>
          <button type="button" onClick={() => goTo(index - 1)} aria-label="Previous slide" className="absolute top-1/2 left-3 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink shadow-lg hover:bg-white md:grid">
            <ChevronLeft />
          </button>
          <button type="button" onClick={() => goTo(index + 1)} aria-label="Next slide" className="absolute top-1/2 right-3 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink shadow-lg hover:bg-white md:grid">
            <ChevronRight />
          </button>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.title}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
                className={`h-2 rounded-full transition-all ${i === index ? "w-7 bg-white" : "w-2 bg-white/50 hover:bg-white/80"} shadow`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
