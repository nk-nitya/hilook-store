import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Account deleted", robots: { index: false } };

export default function AccountDeletedPage() {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h1 className="font-display text-3xl">Your account is deleted</h1>
      <p className="mt-3 text-muted">Your login, profile and photo are gone. We keep past order records only for as long as tax law asks us to.</p>
      <Link href="/" className="btn mt-6">Go to the home page</Link>
    </div>
  );
}
