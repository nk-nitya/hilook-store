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
      <div className="leading-relaxed text-muted">
        {policy.body().split(/^(?=## )/m).map((part) => {
          const [first, ...rest] = part.split("\n");
          const heading = first.startsWith("## ") ? first.slice(3) : null;
          return (
            <section key={first} className="mb-6">
              {heading && <h2 className="mb-1 text-lg font-semibold text-ink">{heading}</h2>}
              <p className="break-words whitespace-pre-line">{(heading ? rest.join("\n") : part).trim()}</p>
            </section>
          );
        })}
      </div>
      <p className="mt-8 text-sm text-muted">
        Still have a question? See our <Link href="/faq" className="text-brand-700 underline">FAQs</Link>, send a{" "}
        <Link href="/complaints" className="text-brand-700 underline">complaint or request</Link>, or{" "}
        <a href={`mailto:${env.supportEmail()}`} className="text-brand-700 underline">email us</a>.
      </p>
    </article>
  );
}
