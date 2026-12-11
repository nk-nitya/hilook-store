import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { str } from "@/lib/params";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const raw = str(sp.next) ?? "/account";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/account";
  if (await getUser()) redirect(next);
  return (
    <div className="mx-auto max-w-sm py-10">
      <h1 className="mb-2 text-center font-display text-3xl">Log in or sign up</h1>
      <p className="mb-6 text-center text-sm text-muted">No password needed. We will email you a one-time code.</p>
      <div className="card p-6">
        <LoginForm next={next} />
      </div>
    </div>
  );
}
