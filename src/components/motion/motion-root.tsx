"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * All page motion in one place, loaded after the page is interactive:
 * - GSAP ScrollTrigger reveals: [data-reveal] blocks fade up in staggered
 *   batches, [data-words] headings rise word by word, [data-parallax="0.2"]
 *   drifts while scrolling.
 * - [data-tilt] cards lean towards the pointer with a soft glare (mouse only).
 * Without JavaScript, or with reduced motion, everything simply shows.
 */
export function MotionRoot() {
  const pathname = usePathname();

  // pointer tilt, one shared listener for the whole site
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let current: HTMLElement | null = null;
    const reset = (el: HTMLElement) => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--glare", "0");
    };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (current && current !== el) reset(current);
      current = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const max = Number(el.dataset.tilt) || 7;
      el.style.setProperty("--ry", `${(x - 0.5) * max}deg`);
      el.style.setProperty("--rx", `${(0.5 - y) * max}deg`);
      el.style.setProperty("--gx", `${x * 100}%`);
      el.style.setProperty("--gy", `${y * 100}%`);
      el.style.setProperty("--glare", "1");
    };
    const onLeave = () => current && reset(current);
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // scroll animations, re-run on every page
  useEffect(() => {
    const root = document.documentElement;
    const showAll = () =>
      document.querySelectorAll("[data-reveal],[data-words]").forEach((el) => el.classList.add("is-in"));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      showAll();
      return;
    }
    root.classList.add("reveal-ready");

    let cancelled = false;
    let teardown = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const seen = new WeakSet<Element>();
        const triggers: ScrollTrigger[] = [];

        // Reveal blocks that enter the screen together as one staggered batch.
        let queue: HTMLElement[] = [];
        let frame = 0;
        const flush = () => {
          frame = 0;
          const batch = queue;
          queue = [];
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1,
            ease: "expo.out",
            stagger: 0.09,
            onComplete() {
              // hand the elements back to CSS, so hover tilt can take over
              for (const el of batch) el.classList.add("is-in");
              gsap.set(batch, { clearProps: "opacity,transform" });
            },
          });
        };
        const io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (!e.isIntersecting) continue;
              io.unobserve(e.target);
              const el = e.target as HTMLElement;
              if (el.hasAttribute("data-words")) {
                gsap.fromTo(el.querySelectorAll(".word-inner"), { y: 0, yPercent: 110 }, {
                  yPercent: 0,
                  duration: 1.1,
                  ease: "expo.out",
                  stagger: 0.06,
                  onComplete() {
                    el.classList.add("is-in");
                    gsap.set(el.querySelectorAll(".word-inner"), { clearProps: "transform" });
                  },
                });
              } else {
                queue.push(el);
                frame ||= requestAnimationFrame(flush);
              }
            }
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
        );

        const scan = () => {
          document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in),[data-words]:not(.is-in)").forEach((el) => {
            if (seen.has(el)) return;
            seen.add(el);
            io.observe(el);
          });
          document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
            if (seen.has(el)) return;
            seen.add(el);
            const speed = Number(el.dataset.parallax) || 0.15;
            const t = gsap.fromTo(
              el,
              { yPercent: -speed * 50 },
              {
                yPercent: speed * 50,
                ease: "none",
                scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: 0.6 },
              },
            );
            if (t.scrollTrigger) triggers.push(t.scrollTrigger);
          });
          document.querySelectorAll<HTMLElement>("[data-scrub-scale]").forEach((el) => {
            if (seen.has(el)) return;
            seen.add(el);
            const t = gsap.fromTo(
              el,
              { scale: 0.93 },
              { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 40%", scrub: 0.6 } },
            );
            if (t.scrollTrigger) triggers.push(t.scrollTrigger);
          });
        };
        scan();
        // pick up content that streams in after the first paint
        const mo = new MutationObserver(() => scan());
        mo.observe(document.body, { childList: true, subtree: true });
        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener("load", refresh);

        teardown = () => {
          io.disconnect();
          mo.disconnect();
          window.removeEventListener("load", refresh);
          if (frame) cancelAnimationFrame(frame);
          triggers.forEach((t) => t.kill(true));
        };
      })
      .catch(showAll);

    return () => {
      cancelled = true;
      teardown();
    };
  }, [pathname]);

  return null;
}
