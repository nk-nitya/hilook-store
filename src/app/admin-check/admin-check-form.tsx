"use client";
/* eslint-disable @next/next/no-img-element -- the QR code is a data URL made by Supabase */
import { useState } from "react";
import { signOut } from "@/app/login/actions";
import { createClient } from "@/lib/supabase/client";

type Setup = { factorId: string; qr: string; secret: string };

export function AdminCheckForm({ mode }: { mode: "setup" | "verify" }) {
  const [setup, setSetup] = useState<Setup | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function begin() {
    setBusy(true);
    setError(null);
    const { mfa } = createClient().auth;
    // Clear half-finished attempts, for example after closing the page midway.
    const { data: factors } = await mfa.listFactors();
    for (const f of factors?.all ?? []) if (f.status === "unverified") await mfa.unenroll({ factorId: f.id });
    const { data, error: enrollError } = await mfa.enroll({ factorType: "totp", friendlyName: `Admin ${Date.now()}`, issuer: "Hi-Look admin" });
    setBusy(false);
    if (enrollError || data.type !== "totp") {
      console.error("mfa enroll", enrollError);
      return setError("Could not start the setup. Please refresh the page and try again.");
    }
    setSetup({ factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { mfa } = createClient().auth;
    let factorId = setup?.factorId;
    if (!factorId) {
      const { data } = await mfa.listFactors();
      factorId = data?.totp[0]?.id;
    }
    const { error: verifyError } = factorId
      ? await mfa.challengeAndVerify({ factorId, code })
      : { error: new Error("no authenticator app found") };
    if (verifyError) {
      console.error("mfa verify", verifyError);
      setError("That code did not work. Wait for the next code in the app and try again.");
      setCode("");
      setBusy(false);
      return;
    }
    // A full page load, so the server sees the new login.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/admin");
  }

  const showCode = mode === "verify" || setup;
  return (
    <div className="card space-y-5 p-6">
      <div>
        <h1 className="font-display text-3xl">
          {mode === "setup" ? "Protect your" : "One more"} <em className="accent text-brand-600">{mode === "setup" ? "admin" : "step"}</em>
        </h1>
        <p className="mt-2 text-sm text-muted">
          {mode === "setup"
            ? "Add an authenticator app, so nobody can open your admin page with only your email. You will need its code each time you log in."
            : "Open your authenticator app and type the 6-digit code for Hi-Look admin."}
        </p>
      </div>

      {mode === "setup" && !setup && (
        <>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            <li>Install Google Authenticator or Microsoft Authenticator on your phone.</li>
            <li>Press the button below and scan the picture with the app.</li>
            <li>Type the 6-digit code the app shows.</li>
          </ol>
          <button type="button" onClick={begin} disabled={busy} className="btn w-full py-3.5">{busy ? "Please wait..." : "Show the QR code"}</button>
        </>
      )}

      {setup && (
        <div className="space-y-3 text-center">
          <img src={setup.qr} alt="QR code to scan with your authenticator app" className="mx-auto h-48 w-48 rounded-xl bg-white p-2" />
          <p className="text-sm text-muted">
            Can&apos;t scan? Type this key into the app: <code className="block font-mono text-ink break-all select-all">{setup.secret}</code>
          </p>
          <p className="text-sm text-muted">Never share this picture or key with anyone.</p>
        </div>
      )}

      {showCode && (
        <form onSubmit={check} className="space-y-4">
          <label className="block">
            <span className="label">6-digit code</span>
            <input
              required
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="input py-3 text-center text-2xl tracking-[0.4em]"
            />
          </label>
          <button className="btn w-full py-3.5" disabled={busy || code.length !== 6}>{busy ? "Checking..." : "Continue"}</button>
        </form>
      )}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{error}</p>}
      <form action={signOut} className="text-center">
        <button className="link-draw pb-0.5 text-sm text-brand-700">Log out</button>
      </form>
    </div>
  );
}
