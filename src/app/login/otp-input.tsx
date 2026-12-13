"use client";
import { useRef, useState } from "react";

const LENGTH = 6;

/** Six neat boxes for the login code. Typing, backspace and pasting all work. */
export function OtpInput({ name = "token", disabled }: { name?: string; disabled?: boolean }) {
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  function fill(start: number, text: string) {
    const clean = text.replace(/\D/g, "").slice(0, LENGTH - start);
    if (!clean) return;
    setDigits((d) => {
      const copy = [...d];
      clean.split("").forEach((c, i) => (copy[start + i] = c));
      return copy;
    });
    refs.current[Math.min(start + clean.length, LENGTH - 1)]?.focus();
  }

  return (
    <div>
      <input type="hidden" name={name} value={digits.join("")} />
      <div className="flex justify-between gap-2" role="group" aria-label="6-digit login code">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={d}
            disabled={disabled}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            autoFocus={i === 0}
            aria-label={`Digit ${i + 1}`}
            maxLength={LENGTH}
            onChange={(e) => {
              const v = e.target.value;
              if (v.length > 1) return fill(i, v);
              const c = v.replace(/\D/g, "");
              setDigits((x) => x.map((old, j) => (j === i ? c : old)));
              if (c && i < LENGTH - 1) refs.current[i + 1]?.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
              if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
              if (e.key === "ArrowRight" && i < LENGTH - 1) refs.current[i + 1]?.focus();
            }}
            onPaste={(e) => {
              e.preventDefault();
              fill(i, e.clipboardData.getData("text"));
            }}
            onFocus={(e) => e.target.select()}
            className="h-14 w-full min-w-0 rounded-xl border border-sand bg-white text-center font-display text-2xl text-brand-800 shadow-[inset_0_1px_2px_rgba(74,28,39,0.06)] outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:opacity-60"
          />
        ))}
      </div>
    </div>
  );
}
