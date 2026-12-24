import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS } from "@/lib/business";
import { env } from "@/lib/env";
import { str } from "@/lib/params";
import { COMPLAINT_TOPICS } from "@/lib/validation";
import { ComplaintForm } from "./complaint-form";

export const metadata: Metadata = {
  title: "Complaints and requests",
  description: "Tell Hi-Look about an order problem, ask about your personal data, or report a security problem.",
  alternates: { canonical: "/complaints" },
};

export default async function ComplaintsPage({ searchParams }: PageProps<"/complaints">) {
  const sp = await searchParams;
  const topic = str(sp.topic) ?? "";
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="eyebrow">We are listening</p>
        <h1 className="mt-1 font-display text-4xl">Complaints and requests</h1>
        <p className="mt-2 text-muted">
          You get a complaint number and a copy straight away. We reply within 48 hours and aim to settle it within one month.
        </p>
      </div>
      <ComplaintForm topic={topic in COMPLAINT_TOPICS ? topic : ""} orderNumber={(str(sp.order) ?? "").slice(0, 20)} />
      <p className="text-sm text-muted">
        {BUSINESS.grievanceOfficer ? `Grievance officer: ${BUSINESS.grievanceOfficer}. ` : ""}
        You can also write to <a href={`mailto:${env.supportEmail()}`} className="text-brand-700 underline">{env.supportEmail()}</a>. See how we use your details in our{" "}
        <Link href="/policies/privacy" className="text-brand-700 underline">privacy policy</Link>.
      </p>
    </div>
  );
}
