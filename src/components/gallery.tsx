"use client";
import { useRef, useState } from "react";
import type { ProductImage as Img } from "@/lib/types";
import { ProductImage } from "./product-image";

/** Product photos. On desktop the main photo zooms in where the mouse points. */
export function Gallery({ images, name }: { images: Img[]; name: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const current = images[active];

  const onMove = (e: React.MouseEvent) => {
    const el = frame.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="md:sticky md:top-32 md:self-start">
      <div
        ref={frame}
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={onMove}
        className="relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-[1.75rem] bg-sand shadow-[0_30px_60px_-35px_rgba(74,28,39,0.5)]"
      >
        <div key={current?.id ?? "none"} className="h-full w-full animate-[page-in_.5s_var(--ease-out-soft)]">
          <ProductImage
            src={current?.url}
            alt={current?.alt ?? name}
            eager
            className={`h-full w-full transition-transform duration-300 ease-out [transform-origin:var(--zx,50%)_var(--zy,50%)] ${zoom ? "md:scale-[1.7]" : ""}`}
          />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-1 ring-black/5 ring-inset" />
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === active}
              className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-cream transition duration-300 ${i === active ? "ring-brand-600" : "opacity-70 ring-transparent hover:opacity-100"}`}
            >
              <ProductImage src={img.url} alt="" className="h-full w-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
