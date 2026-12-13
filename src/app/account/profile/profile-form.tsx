"use client";
import { useActionState, useEffect } from "react";
import { refreshAccount } from "@/components/header/use-account";
import { UsernameField } from "@/components/username-field";
import type { Profile } from "@/lib/auth";
import { updateProfile, type ProfileState } from "./actions";
import { AvatarPicker } from "./avatar-picker";

type Props = {
  profile: Profile;
  loginEmail: string | null;
  loginPhone: string | null;
  initials: string;
};

export function ProfileForm({ profile, loginEmail, loginPhone, initials }: Props) {
  const [state, action, pending] = useActionState(updateProfile, {} as ProfileState);
  const today = new Date().toISOString().slice(0, 10);
  useEffect(() => {
    if (state.ok) refreshAccount();
  }, [state]);

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[300px_1fr]">
      <aside className="h-fit space-y-5 rounded-[1.75rem] border border-sand bg-white/80 p-6 text-center shadow-[0_30px_60px_-40px_rgba(74,28,39,0.6)] lg:sticky lg:top-32">
        <AvatarPicker userId={profile.id} initialUrl={profile.avatar_url ?? ""} initials={initials} />
        <div>
          <p className="font-display text-2xl">{profile.full_name || "Your name"}</p>
          {profile.username && <p className="text-sm text-muted">@{profile.username}</p>}
        </div>
        <p className="text-xs text-muted">JPG, PNG or WebP. We crop it to a square for you.</p>
      </aside>

      <div className="space-y-6">
        <section className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <h2 className="font-semibold sm:col-span-2">Profile</h2>
          <div className="sm:col-span-2">
            <UsernameField defaultValue={profile.username ?? ""} current={profile.username ?? ""} />
          </div>
          <Field label="Full name" className="sm:col-span-2">
            <input name="fullName" defaultValue={profile.full_name ?? ""} maxLength={100} autoComplete="name" className="input py-2.5" />
          </Field>
          <Field label="Date of birth" hint="optional, for birthday surprises">
            <input name="dateOfBirth" type="date" min="1900-01-01" max={today} defaultValue={profile.date_of_birth ?? ""} className="input py-2.5" />
          </Field>
        </section>

        <section className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <h2 className="font-semibold sm:col-span-2">Contact details</h2>
          <Field label="Email" hint={loginEmail ? "used to log in" : "for order updates"}>
            {loginEmail ? (
              <input value={loginEmail} readOnly className="input bg-cream py-2.5 text-muted" />
            ) : (
              <input name="contactEmail" type="email" defaultValue={profile.email ?? ""} autoComplete="email" className="input py-2.5" placeholder="you@example.com" />
            )}
          </Field>
          <Field label="Mobile number" hint={loginPhone ? "used to log in" : "for delivery updates"}>
            {loginPhone ? (
              <input value={`+${loginPhone}`} readOnly className="input bg-cream py-2.5 text-muted" />
            ) : (
              <input name="phone" type="tel" inputMode="numeric" maxLength={14} defaultValue={profile.phone ?? ""} autoComplete="tel-national" className="input py-2.5" placeholder="98765 43210" />
            )}
          </Field>
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <button className="btn px-8 py-3.5 text-base" disabled={pending}>{pending ? "Saving..." : "Save changes"}</button>
          {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
          {state.ok && !pending && <p className="text-sm text-emerald-700">Saved. Looking good!</p>}
        </div>
      </div>
    </form>
  );
}

function Field({ label, hint, className = "", children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">
        {label} {hint && <span className="font-normal text-muted">({hint})</span>}
      </span>
      {children}
    </label>
  );
}
