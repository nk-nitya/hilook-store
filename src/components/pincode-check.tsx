"use client";
import { useState } from "react";

export function PincodeCheck({ weightGrams }: { weightGrams: number }) {
  const [pincode, setPincode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function check(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      setMsg({ ok: false, text: "Enter a valid 6-digit pincode." });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/pincode?pincode=${pincode}&weight=${weightGrams}`);
      const json = await res.json();
      if (!res.ok) setMsg({ ok: false, text: json.error ?? "Could not check right now." });
      else if (!json.serviceable) setMsg({ ok: false, text: "Sorry, we do not deliver to this pincode yet." });
      else
        setMsg({
          ok: true,
          text: json.etdDays ? `Delivers in about ${json.etdDays} days.` : "Delivery available to this pincode.",
        });
    } catch {
      setMsg({ ok: false, text: "Could not check right now." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={check} className="rounded-xl bg-stone-50 p-3">
      <label htmlFor="pin" className="label">Check delivery</label>
      <div className="flex gap-2">
        <input
          id="pin"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
          placeholder="Pincode"
          className="input max-w-40"
        />
        <button className="btn-outline" disabled={busy}>{busy ? "Checking..." : "Check"}</button>
      </div>
      {msg && <p className={`mt-2 text-sm ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.text}</p>}
    </form>
  );
}
