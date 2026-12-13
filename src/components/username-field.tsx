"use client";
import { useEffect, useState } from "react";
import { checkUsername } from "@/app/login/actions";
import { USERNAME_HINT } from "@/lib/validation";

/** Username box that says whether the name is free while you type. */
export function UsernameField({ defaultValue = "", current = "" }: { defaultValue?: string; current?: string }) {
  const [value, setValue] = useState(defaultValue);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    const v = value.trim().toLowerCase();
    if (!v || v === current) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear the hint when there is nothing to check
      setStatus(null);
      return;
    }
    let live = true;
    const t = setTimeout(async () => {
      const r = await checkUsername(v);
      if (live) setStatus(r);
    }, 450);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [value, current]);

  return (
    <label className="block">
      <span className="label">Username</span>
      <span className="relative block">
        <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-muted">@</span>
        <input
          name="username"
          required
          value={value}
          onChange={(e) => setValue(e.target.value.toLowerCase().replace(/\s/g, ""))}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          minLength={3}
          maxLength={20}
          className="input py-2.5"
          style={{ paddingLeft: "1.75rem" }}
          placeholder="yourname"
        />
      </span>
      <span className={`mt-1 block text-xs ${status ? (status.ok ? "text-emerald-700" : "text-red-700") : "text-muted"}`}>
        {status?.message || USERNAME_HINT}
      </span>
    </label>
  );
}
