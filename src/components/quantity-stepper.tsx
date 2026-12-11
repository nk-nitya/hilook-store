"use client";

/** Compact "− 2 +" quantity control. The number pops when it changes. */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  size = "md",
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
}) {
  const btn = `grid place-items-center rounded-full text-lg leading-none transition duration-200 hover:bg-brand-600 hover:text-white active:scale-90 disabled:pointer-events-none disabled:opacity-30 ${size === "sm" ? "h-7 w-7" : "h-9 w-9"}`;
  return (
    <div className={`inline-flex items-center gap-1 rounded-full border border-sand bg-white p-1 shadow-sm ${size === "sm" ? "text-sm" : ""}`} role="group" aria-label="Quantity">
      <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Decrease quantity">
        −
      </button>
      <span key={value} aria-live="polite" className={`animate-bump text-center font-semibold tabular-nums ${size === "sm" ? "w-6" : "w-8"}`}>
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}
