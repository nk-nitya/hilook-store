import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { DeleteForm } from "./delete-form";

export const metadata: Metadata = { title: "Delete my account", robots: { index: false } };

export default async function DeleteAccountPage() {
  await requireUser("/account/delete");
  return (
    <div className="mx-auto max-w-lg space-y-5">
      <Link href="/account/profile" className="text-sm text-muted hover:text-brand-700">← My profile</Link>
      <h1 className="font-display text-3xl">Delete my account</h1>
      <div className="card space-y-4 p-5 text-sm sm:p-6">
        <p><b>Deleted straight away:</b> your login, username, name, phone number and profile photo.</p>
        <p><b>Kept:</b> records of past orders, including the delivery address, for as long as tax law asks us to. They are no longer linked to a login.</p>
        <p>This cannot be undone.</p>
        <DeleteForm />
      </div>
    </div>
  );
}
