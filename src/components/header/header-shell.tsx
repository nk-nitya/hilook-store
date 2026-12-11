"use client";
import { useEffect, useState } from "react";

/** Sticky header that turns glassy with a soft shadow once the page scrolls. */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md transition-shadow duration-500 supports-[backdrop-filter]:bg-cream/80 data-[scrolled]:shadow-[0_10px_30px_-18px_rgba(74,28,39,0.45)]"
    >
      {children}
    </header>
  );
}
