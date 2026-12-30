/** Crochet doily in fine line art: rings of looped stitches. Purely decorative. */
export function Doily({ className = "" }: { className?: string }) {
  const ring = (n: number, r: number, w: number, h: number) =>
    Array.from({ length: n }, (_, i) => (
      <path key={`${r}-${i}`} transform={`rotate(${((360 / n) * i).toFixed(2)} 200 200)`}
        d={`M${200 - w} ${200 - r} C ${200 - w * 1.3} ${200 - r - h}, ${200 + w * 1.3} ${200 - r - h}, ${200 + w} ${200 - r}`} />
    ));
  return (
    <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden className={className}>
      {[18, 46, 78, 112, 146].map((r) => <circle key={r} cx="200" cy="200" r={r} strokeDasharray="5 3" />)}
      {ring(8, 18, 6, 22)}{ring(16, 46, 8, 26)}{ring(24, 78, 9, 26)}{ring(32, 112, 10, 28)}{ring(36, 146, 12, 38)}
      {Array.from({ length: 24 }, (_, i) => <path key={i} transform={`rotate(${i * 15} 200 200)`} d="M200 122V96M194 118l6-20 6 20" />)}
    </svg>
  );
}
