/** Fine gold line-art mandala, drawn in code (no image download). Purely decorative. */
export function Mandala({ className = "" }: { className?: string }) {
  const petals = Array.from({ length: 24 }, (_, i) => i * 15);
  const small = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" aria-hidden className={className}>
      <g strokeWidth="0.8">
        <circle cx="200" cy="200" r="196" />
        <circle cx="200" cy="200" r="186" strokeDasharray="2 6" />
        <circle cx="200" cy="200" r="150" />
        <circle cx="200" cy="200" r="96" />
        <circle cx="200" cy="200" r="60" strokeDasharray="1 4" />
        <circle cx="200" cy="200" r="22" />
        {petals.map((r) => (
          <g key={r} transform={`rotate(${r} 200 200)`}>
            <path d="M200 50c14 22 14 48 0 70c-14-22-14-48 0-70Z" />
            <circle cx="200" cy="30" r="4" />
          </g>
        ))}
        {small.map((r) => (
          <g key={r} transform={`rotate(${r + 15} 200 200)`}>
            <path d="M200 110c20 18 20 50 0 68c-20-18-20-50 0-68Z" />
            <path d="M200 140v40" />
          </g>
        ))}
      </g>
    </svg>
  );
}
