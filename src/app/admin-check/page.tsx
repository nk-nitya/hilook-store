import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminStatus, requireUser } from "@/lib/auth";
import { AdminCheckForm } from "./admin-check-form";

export const metadata: Metadata = { title: "Admin check", robots: { index: false, follow: false } };

/** The second step of logging in to /admin: a code from an authenticator app. */
export default async function AdminCheckPage() {
  await requireUser("/admin");
  const status = await adminStatus();
  if (status === "none") redirect("/?error=not-admin");
  if (status === "ok") redirect("/admin");
  return (
    <div className="mx-auto max-w-md py-8">
      <AdminCheckForm mode={status} />
    </div>
  );
}
