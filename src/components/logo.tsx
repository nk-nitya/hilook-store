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
 * The official stacked lockup: HL monogram on top (shapes untouched) and
 * "HI·LOOK" centred below it, set in the site font. A light depth shadow
 * and a gentle 3D sway of the monogram every 10 seconds; on hover only a soft
 * gold sheen passes over it (nothing moves).
 */
export function LogoLockup({ tone = "burgundy", size = "md", className = "" }: { tone?: "burgundy" | "gold"; size?: "md" | "lg"; className?: string }) {
  const mark = { maskImage: `url(${MARK})`, WebkitMaskImage: `url(${MARK})`, aspectRatio: "1201 / 1194" };
  const color = tone === "gold" ? "text-gold-light" : "text-brand-600";
  return (
    <span className={`logo-lockup group/logo inline-flex flex-col items-center ${color} ${className}`}>
      <span aria-hidden className="logo-lockup-turn block">
        <span className={`logo-lockup-mark logo-mask block ${size === "lg" ? "h-20" : "h-9 sm:h-10"}`} style={mark} />
      </span>
      <span
        aria-hidden
        className={`block leading-none font-semibold whitespace-nowrap ${size === "lg" ? "mt-2.5 text-[22px] tracking-[0.08em]" : "mt-1 text-[11px] tracking-[0.08em] sm:text-xs"}`}
        style={{ marginRight: "-0.08em" /* balance the trailing letter-spacing */ }}
      >
        HI·LOOK
      </span>
      <span className="sr-only">Hi-Look</span>
    </span>
  );
}
