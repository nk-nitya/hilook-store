import Link from "next/link";
import { getShopCategories, getSoonCategories } from "@/lib/catalog";
import { buildCategoryTree } from "@/lib/category-tree";
import { env } from "@/lib/env";
import { MailIcon, PhoneIcon } from "./icons";
import { LogoLockup } from "./logo";
import { BUSINESS } from "@/lib/business";
import { TAGLINE } from "@/lib/brand";

const care = [
  { href: "/policies/contact", label: "Customer support" },
  { href: "/policies/shipping", label: "Shipping policy" },
  { href: "/policies/refunds", label: "Returns and refunds" },
  { href: "/faq", label: "FAQs" },
  { href: "/account", label: "Track your order" },
  { href: "/complaints", label: "Complaints and requests" },
];
const company = [
  { href: "/about", label: "About us" },
  { href: "/policies/terms", label: "Terms and conditions" },
  { href: "/policies/privacy", label: "Privacy policy" },
  { href: "/policies/contact", label: "Contact us" },
];

export async function Footer() {
  const tree = buildCategoryTree(await getShopCategories());
  const soon = buildCategoryTree(await getSoonCategories());
  const email = env.supportEmail();
  const phone = env.supportPhone();
  const heading = "mb-4 text-xs font-semibold tracking-[0.2em] text-gold-light uppercase";
  const link = "link-draw text-cream/75 transition hover:text-white";

  return (
    <footer className="relative mt-24 overflow-hidden bg-brand-900 text-cream">
      <div aria-hidden className="pattern-jaali pointer-events-none absolute inset-x-0 top-0 h-64 opacity-[0.08] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="relative mx-auto max-w-7xl px-6 pt-16 text-center">
        <p className="font-display text-3xl leading-tight sm:text-5xl">
          Handpicked with care, <em className="accent text-gold-light">made to be cherished.</em>
        </p>
        <div className="ornament mt-6" aria-hidden>✦</div>
      </div>
      <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-block text-cream" aria-label="Hi-Look home">
            <LogoLockup tone="gold" size="lg" />
          </Link>
          <p className="tagline mt-4 text-2xl text-gold-light">{TAGLINE}</p>
          <p className="mt-5 max-w-xs text-sm text-cream/75">
            Sarees, necklaces, earrings and handcrafted finds, handpicked with care and delivered across India.
          </p>
          <ul className="mt-5 space-y-2 text-sm">
            <li>
              <a href={`mailto:${email}`} className={`inline-flex items-center gap-2 ${link}`}><MailIcon /> {email}</a>
            </li>
            {phone && (
              <li>
                <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className={`inline-flex items-center gap-2 ${link}`}><PhoneIcon /> {phone}</a>
              </li>
            )}
          </ul>
        </div>

        <nav aria-label="Shop">
          <p className={heading}>Shop</p>
          <ul className="space-y-2.5 text-sm">
            {tree.map((c) => (
              <li key={c.id}><Link href={`/category/${c.slug}`} className={link}>{c.name}</Link></li>
            ))}
            {soon.map((c) => (
              <li key={c.id}><Link href={`/category/${c.slug}`} className={link}>{c.name}</Link> <span className="text-xs text-gold-light">soon</span></li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Customer care">
          <p className={heading}>Customer care</p>
          <ul className="space-y-2.5 text-sm">
            {care.map((l) => (
              <li key={l.label}><Link href={l.href} className={link}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company">
          <p className={heading}>Company</p>
          <ul className="space-y-2.5 text-sm">
            {company.map((l) => (
              <li key={l.label}><Link href={l.href} className={link}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl space-y-5 px-6 py-10 text-sm leading-relaxed text-cream/65">
          <div>
            <h2 className="mb-2 font-semibold text-cream">About Hi-Look</h2>
            <p>
              Hi-Look Overseas began as an import-export business and has grown into a family of ventures connected by one vision:
              quality, trust and progress. Our lifestyle collection celebrates traditional craftsmanship and the people behind it,
              bringing together sarees, fashion jewellery, crochet creations, handicrafts, purses, accessories and home furnishing,
              from timeless designs to everyday pieces.
            </p>
          </div>
          <div>
            <h2 className="mb-2 font-semibold text-cream">Shop handcrafted products online</h2>
            <p>
              Discover beaded necklaces and necklace sets, mosaic earrings, beaded hoops and tassel earrings, and sarees with
              woven-look borders and tassels. Every order is packed with care, paid for securely through Razorpay with UPI,
              cards or netbanking, and shipped with tracking to pincodes across India.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-5 text-xs text-cream/60 sm:flex-row">
          <p>
            {BUSINESS.legalName && <span className="mb-1 block">{BUSINESS.legalName}{BUSINESS.address && `, ${BUSINESS.address}`}{BUSINESS.gstin && ` · GSTIN ${BUSINESS.gstin}`}</span>}
            © {new Date().getFullYear()} Hi-Look Overseas. All rights reserved. Hi-Look and the HL logo are trademarks of Hi-Look Overseas.
          </p>
          <p className="flex flex-wrap gap-2">
            {["UPI", "Cards", "Netbanking", ...(env.codEnabled() ? ["Cash on delivery"] : [])].map((m) => (
              <span key={m} className="rounded border border-white/20 px-2 py-0.5">{m}</span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
