import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { env } from "@/lib/env";
import { POLICIES } from "@/lib/policies";

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: POLICIES[slug]?.title };
}

export default async function PolicyPage({ params }: PageProps<"/policies/[slug]">) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();
  return (
    <article className="mx-auto max-w-2xl">
      <h1 className="mb-4 font-display text-3xl">{policy.title}</h1>
      <div className="leading-relaxed whitespace-pre-line text-muted">
        {policy.body.replaceAll("[your email]", env.supportEmail()).replace("[your number]", env.supportPhone() || "[your number]")}
      </div>
      <p className="mt-8 text-sm text-muted">
        Still have a question? See our <Link href="/faq" className="text-brand-700 underline">FAQs</Link> or{" "}
        <a href={`mailto:${env.supportEmail()}`} className="text-brand-700 underline">email us</a>.
      </p>
    </article>
  );
}
