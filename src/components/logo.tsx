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
        <span className="mt-1 hidden text-[9px] font-semibold tracking-[0.32em] text-muted uppercase sm:block">Fashion &amp; Crafts</span>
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
