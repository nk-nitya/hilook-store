import type { Metadata } from "next";
import Link from "next/link";
import { getProfile, requireUser } from "@/lib/auth";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "My profile", robots: { index: false } };

export default async function ProfilePage() {
  const user = await requireUser("/account/profile");
  const profile = await getProfile();
  const base = profile?.full_name || profile?.username || user.email || "H";
  const initials = base
    .split(/[\s@._]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

  return (
    <div className="space-y-6">
      <div>
        <Link href="/account" className="text-sm text-muted hover:text-brand-700">← My account</Link>
        <h1 className="mt-1 font-display text-3xl">
          My <em className="accent text-brand-600">profile</em>
        </h1>
        {!profile?.username && (
          <p className="mt-1 text-sm text-muted">Pick a username to finish setting up your profile.</p>
        )}
      </div>
      {!profile ? (
        <p className="card p-5 text-sm text-muted">We could not load your profile. Please refresh the page.</p>
      ) : (
        <ProfileForm profile={profile} loginEmail={user.email || null} loginPhone={user.phone || null} initials={initials} />
      )}
      <p className="text-sm text-muted">
        Want to leave? <Link href="/account/delete" className="text-red-700 underline">Delete my account</Link>
      </p>
    </div>
  );
}
