"use client";
import { useLayoutEffect } from "react";

/**
 * Shown only if the next page is not ready yet (most shop pages are cached and
 * open instantly). It jumps to the top straight away and fills the screen, so
 * the page no longer shrinks and leaves you looking at the footer.
 */
export default function Loading() {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  return (
    <div className="grid min-h-[100svh] place-items-start justify-center pt-[18vh]" role="status" aria-label="Loading">
      <span
        className="loading-mark logo-mask block h-14"
        style={{ maskImage: "url(/brand/hilook-mark.svg)", WebkitMaskImage: "url(/brand/hilook-mark.svg)", aspectRatio: "1201 / 1194" }}
      />
    </div>
  );
}
