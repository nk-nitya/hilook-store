"use client";
import { useRef, useState } from "react";

const MAX = 8;

/**
 * Neat boxes for the login code. Starts with `length` boxes (Supabase's
 * "Email OTP Length", 6 by default) and grows to 8 if a longer code is
 * pasted or auto-filled, so the login still works if that setting changes.
 */
export function OtpInput({ name = "token", length = 6, disabled }: { name?: string; length?: number; disabled?: boolean }) {
  const start = Math.min(Math.max(length, 6), MAX);
  const [digits, setDigits] = useState<string[]>(Array(start).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  /** Writes text into the boxes from box `at`, adding boxes (up to 8) if needed. */
  function fill(at: number, text: string) {
    const clean = text.replace(/\D/g, "").slice(0, MAX);
    if (!clean) return;
    // A whole code pasted or auto-filled anywhere replaces everything.
    const from = clean.length >= start ? 0 : at;
    const chars = clean.slice(0, MAX - from).split("");
    const size = Math.max(digits.length, from + chars.length);
    const copy = Array.from({ length: size }, (_, i) => digits[i] ?? "");
    chars.forEach((c, i) => (copy[from + i] = c));
    setDigits(copy);
    requestAnimationFrame(() => refs.current[Math.min(from + chars.length, size - 1)]?.focus());
  }

  return (
    <div>
      <input type="hidden" name={name} value={digits.join("")} />
      <div className="flex justify-between gap-1.5 sm:gap-2" role="group" aria-label="Login code">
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
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "");
              if (v.length > 1) return fill(i, v);
              setDigits((x) => x.map((old, j) => (j === i ? v : old)));
              if (v && i < digits.length - 1) refs.current[i + 1]?.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
              if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
              if (e.key === "ArrowRight" && i < digits.length - 1) refs.current[i + 1]?.focus();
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
