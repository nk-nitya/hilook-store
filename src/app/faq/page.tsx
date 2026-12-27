import type { Metadata } from "next";
import Link from "next/link";
import { REPORT_WITHIN } from "@/lib/business";
import { env } from "@/lib/env";
import { formatINR } from "@/lib/format";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers about orders, payment, shipping, returns and products at Hi-Look.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const email = env.supportEmail();
  const groups: { title: string; items: [string, string][] }[] = [
    {
      title: "Orders and payment",
      items: [
        ["How do I place an order?", "Add items to your cart, open the cart and press Checkout. Log in with your email (we send a one-time code, no password needed), enter your address and pay."],
        ["Which payment methods do you accept?", `UPI, debit and credit cards and netbanking through Razorpay${env.codEnabled() ? `. Cash on delivery is also available for a small fee of ${formatINR(env.codFeePaise())}` : ""}.`],
        ["Is it safe to pay on this website?", "Yes. Payments are processed by Razorpay, a RBI-compliant payment gateway. We never see or store your card or UPI details."],
        ["Can I change or cancel my order?", `You can cancel before your order ships. Email us at ${email} with your order number.`],
      ],
    },
    {
      title: "Shipping and delivery",
      items: [
        ["How long does delivery take?", "Orders are packed within 1 to 3 working days and usually reach you 3 to 7 working days after dispatch, depending on your pincode."],
        ["How much is shipping?", `Shipping is free on orders above ${formatINR(env.freeShippingAbovePaise())}. Below that, a flat fee of ${formatINR(env.flatShippingPaise())} applies. You always see the exact amount before paying.`],
        ["Do you deliver to my pincode?", "Enter your pincode on any product page to check delivery to your area."],
        ["How do I track my order?", "Open My orders from the account icon. Your tracking number appears there once the order ships."],
      ],
    },
    {
      title: "Returns and refunds",
      items: [
        ["What if my item arrives damaged?", `Tell us within ${REPORT_WITHIN} of delivery, with photos or an unboxing video, and we will replace it or refund you. If a genuine fault only shows up later, still contact us.`],
        ["How long do refunds take?", "Refunds for online payments go back to your original payment method within 5 to 7 working days after approval."],
        ["Can I return something if I change my mind?", "No, all sales are final. We give refunds or replacements only if an item is damaged, faulty, wrong or not as described, if your order arrives late or never arrives, or where the law requires it."],
      ],
    },
    {
      title: "Products",
      items: [
        ["Will the colour look exactly like the photo?", "We try to show colours accurately, but screens differ and handmade pieces can vary slightly. That is part of their charm."],
        ["How do I pick my bangle size?", "2.4 is small, 2.6 is medium and 2.8 is large. If you are between sizes, choose the larger one."],
        ["Do sarees come with a blouse piece?", "Yes, unless the product description says otherwise. Sizes and fabric details are listed on every product page."],
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <p className="eyebrow">Help centre</p>
      <h1 className="mt-1 font-display text-4xl">Frequently asked questions</h1>
      <p className="mt-2 text-muted">
        Can&apos;t find your answer? Write to <a href={`mailto:${email}`} className="text-brand-700 underline">{email}</a> or see our{" "}
        <Link href="/policies/contact" className="text-brand-700 underline">contact page</Link>.
      </p>
      <div className="mt-10 space-y-10">
        {groups.map((g) => (
          <section key={g.title}>
            <h2 className="mb-3 font-display text-2xl">{g.title}</h2>
            <div className="card divide-y divide-stone-200">
              {g.items.map(([q, a]) => (
                <details key={q} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                    {q}
                    <span className="text-xl text-brand-600 transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
