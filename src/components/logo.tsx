// The Hi-Look registered logo, traced from the original artwork. The shapes
// are untouched; only the colour changes (it follows the text colour).

const MARK = "/brand/hilook-mark.svg"; // 1201 x 1194
const WORD = "/brand/hilook-wordmark.svg"; // 1884 x 456

function Mask({ src, className, ratio }: { src: string; className?: string; ratio: string }) {
  return (
    <span
      aria-hidden
      className={`logo-mask block ${className ?? ""}`}
      style={{ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})`, aspectRatio: ratio }}
    />
  );
}

/** Monogram and wordmark side by side, for the navbar. */
export function LogoInline({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <Mask src={MARK} ratio="1201 / 1194" className="h-10 sm:h-11" />
      <span className="flex flex-col">
        <Mask src={WORD} ratio="1884 / 456" className="h-[18px] sm:h-5" />
        <span className="mt-1 hidden text-[9px] font-semibold tracking-[0.55em] text-muted uppercase sm:block">Overseas</span>
      </span>
      <span className="sr-only">Hi-Look home</span>
    </span>
  );
}

/** The original stacked logo (monogram above the wordmark). */
export function LogoStacked({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex flex-col items-center ${className}`} role="img" aria-label="Hi-Look">
      <Mask src={MARK} ratio="1201 / 1194" className="h-20" />
      <Mask src={WORD} ratio="1884 / 456" className="mt-1 h-[29px]" />
    </span>
  );
}

/**
 * Dimensional logo: the HL monogram (shapes untouched) with a sculpted
 * gradient, a light bevel and a stacked shadow, beside a slimmer "HI-LOOK"
 * set in Instrument Serif with the same finish. `tone` picks burgundy for
 * light backgrounds or champagne gold for dark ones.
 */
export function Logo3D({ tone = "burgundy", size = "md", className = "" }: { tone?: "burgundy" | "gold"; size?: "md" | "lg"; className?: string }) {
  const mark = { maskImage: `url(${MARK})`, WebkitMaskImage: `url(${MARK})`, aspectRatio: "1201 / 1194" };
  return (
    <span className={`logo3d logo3d-${tone} group/logo inline-flex items-center ${size === "lg" ? "gap-3.5" : "gap-2.5"} ${className}`}>
      <span className={`relative block transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover/logo:-rotate-6 group-hover/logo:scale-105 ${size === "lg" ? "h-16" : "h-10 sm:h-11"}`} style={{ aspectRatio: "1201 / 1194" }}>
        <span aria-hidden className="logo3d-rim logo-mask absolute inset-0" style={mark} />
        <span aria-hidden className="logo3d-face logo-mask absolute inset-0" style={mark} />
      </span>
      <span aria-hidden data-text="HI-LOOK" className={`logo3d-word font-serif leading-none tracking-[0.14em] ${size === "lg" ? "text-4xl" : "text-[26px] sm:text-[28px]"}`}>
        HI-LOOK
      </span>
      <span className="sr-only">Hi-Look</span>
    </span>
  );
}
