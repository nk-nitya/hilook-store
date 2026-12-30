import type { Metadata } from "next";
import Link from "next/link";
import { HandIcon, ShieldIcon } from "@/components/icons";
import { ElevatorsLink } from "@/components/elevators-link";
import { LogoLockup } from "@/components/logo";
import { ProductImage } from "@/components/product-image";

export const metadata: Metadata = {
  title: "About us",
  description:
    "The story behind Hi-Look Overseas: from import and export to a lifestyle and handcrafted collection and Hi-Look Elevators India Pvt. Ltd.",
  alternates: { canonical: "/about" },
};

const journey = [
  { when: "The beginning", title: "Import & export", text: "Connecting products and opportunities across markets." },
  { when: "Growing", title: "Lifestyle collection", text: "Sarees, jewellery, crochet, handicrafts, purses and more." },
  { when: "Since 2016", title: "Hi-Look Elevators", text: "Manufacturing, supply, installation and service across India." },
  { when: "Today", title: "One vision", text: "Different ventures, connected by quality, trust and progress." },
];

const values = [
  { title: "Quality", text: "Paying attention to quality in every product and every project.", icon: HandIcon },
  { title: "Trust", text: "Honest work and the trust people place in us keep us moving forward.", icon: ShieldIcon },
  {
    title: "Progress",
    text: "Learning, change and steady growth, while building relationships that last.",
    icon: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden>
        <path d="M3 17l6-6 4 4 8-8" /><path d="M14 7h7v7" />
      </svg>
    ),
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-20 pb-6">
      {/* Banner */}
      <section className="-mt-6 mx-[calc(50%-50vw)] bg-brand-800 text-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 sm:px-10 md:grid-cols-[1.4fr_1fr] md:py-24">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-gold-light uppercase">About us</p>
            <h1 className="mt-3 font-display text-4xl leading-tight sm:text-6xl">The story behind Hi-Look Overseas</h1>
            <p className="mt-6 max-w-2xl text-lg text-cream/85">
              Every business has a beginning, and ours started with a simple vision: to build something meaningful through
              quality, trust and good relationships.
            </p>
          </div>
          <div className="flex justify-center">
            <span className="grid h-64 w-64 place-items-center rounded-full bg-cream text-brand-600 shadow-2xl ring-8 ring-white/10">
              <LogoLockup size="lg" />
            </span>
          </div>
        </div>
      </section>

      {/* Journey */}
      <section>
        <div className="mb-10 text-center">
          <p className="eyebrow">Our journey</p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl">From one business to many</h2>
        </div>
        <ol className="relative grid gap-6 md:grid-cols-4">
          <span aria-hidden className="absolute top-5 right-[12%] left-[12%] hidden h-px bg-brand-200 md:block" />
          {journey.map((j, i) => (
            <li key={j.title} className="relative text-center">
              <span className="relative mx-auto grid h-10 w-10 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white ring-8 ring-cream">
                {i + 1}
              </span>
              <p className="eyebrow mt-4">{j.when}</p>
              <p className="mt-1 font-display text-xl">{j.title}</p>
              <p className="mx-auto mt-1 max-w-56 text-sm text-muted">{j.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Where it began */}
      <section className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">Where it began</p>
        <p className="mt-4 text-xl leading-relaxed">
          <b>Hi-Look Overseas began as an import-export business</b>, connecting products and opportunities across markets. As the
          business grew, so did our ambitions. Over time, we expanded into new areas, bringing together two distinct ventures under
          the Hi-Look name: a lifestyle and handcrafted product collection, and an elevator solutions business.
        </p>
        <p className="mt-5 leading-relaxed text-muted">
          Today, Hi-Look Overseas represents this journey of growth and diversification. While our businesses serve different needs,
          they are connected by the same approach — understanding our customers, paying attention to quality and building
          relationships that last.
        </p>
      </section>

      {/* Lifestyle collection */}
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-3">
          {["bottle-green-rose-pink-saree/2", "yellow-red-flower-beaded-set/1", "cobalt-blue-hexagon-paisley-earrings/1", "dark-green-multicolour-necklace/3"].map((s, i) => (
            <div key={s} className={`overflow-hidden rounded-3xl ${i % 2 ? "translate-y-6" : ""}`}>
              <ProductImage src={`/products/${s}.webp`} alt="" className="aspect-square w-full" />
            </div>
          ))}
        </div>
        <div>
          <p className="eyebrow">Venture one</p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl">Our Lifestyle Collection</h2>
          <p className="mt-5 leading-relaxed">
            Our journey into lifestyle products grew from an appreciation for traditional craftsmanship, creativity and the little
            details that make everyday things special.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            Our collection brings together sarees, jewellery, crochet creations, handicrafts, purses and more. We value the
            individuality of each piece and the effort behind handmade work. From traditional designs to pieces suited to everyday
            style and special occasions, we aim to bring together products that people can enjoy and make their own.
          </p>
          <blockquote className="mt-6 border-l-4 border-gold pl-4 text-lg font-medium">
            For us, it&apos;s not just about offering products. It&apos;s about celebrating creativity, craftsmanship and the people who
            bring these creations to life.
          </blockquote>
          <Link href="/search" className="btn mt-8">Explore the collection</Link>
        </div>
      </section>

      {/* Elevators */}
      <section className="grid items-center gap-10 rounded-3xl bg-sand p-6 sm:p-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="eyebrow">Venture two</p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl">Hi-Look Elevators India Pvt. Ltd.</h2>
          <p className="mt-5 leading-relaxed">
            Another important chapter in our journey is <b>Hi-Look Elevators India Pvt. Ltd.</b>, our venture in the elevator industry.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            Established in 2016, the company manufactures, supplies and installs elevators, while also providing service and
            maintenance support across India. Safety, dependable performance and customer support remain important parts of its
            work. The aim is to provide practical elevator solutions that make everyday movement more convenient and accessible.
          </p>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-white p-4">
              <dt className="eyebrow">Established</dt>
              <dd className="mt-1 font-display text-2xl">2016</dd>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <dt className="eyebrow">Corporate office</dt>
              <dd className="mt-1 font-semibold">Rohini, New Delhi</dd>
            </div>
            <div className="rounded-2xl bg-white p-4 sm:col-span-2">
              <dt className="eyebrow">Branches</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {["Meerut", "Dehradun", "Kashipur", "Rudrapur", "Nepal"].map((b) => (
                  <span key={b} className="rounded-full bg-cream px-3 py-1 text-sm">{b}</span>
                ))}
              </dd>
            </div>
            <div className="rounded-2xl bg-white p-4 sm:col-span-2">
              <dt className="eyebrow">Range</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {["Passenger lifts", "Home lifts", "Glass panoramic lifts", "Hospital lifts", "Goods lifts", "Escalators"].map((b) => (
                  <span key={b} className="rounded-full border border-stone-300 px-3 py-1 text-sm">{b}</span>
                ))}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-muted">Working with residential, commercial and other project requirements.</p>
          <ElevatorsLink className="mt-6" />
        </div>
        <ProductImage src="/catalogue/about-elevators.svg" alt="Illustration of an elevator" className="mx-auto aspect-square w-full max-w-md rounded-3xl" />
      </section>

      {/* Growing with purpose */}
      <section>
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Looking ahead</p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl">Growing With Purpose</h2>
          <p className="mt-5 leading-relaxed">
            From our beginnings in import and export to expanding into lifestyle products and elevator solutions, the journey of
            Hi-Look Overseas has been one of learning, change and steady growth.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            We know that each business comes with its own responsibilities and challenges. What keeps us moving forward is our
            commitment to quality, honest work and the trust people place in us. As we continue to grow, we look forward to building
            new relationships, exploring new opportunities and serving our customers with the same care that has shaped our journey.
          </p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {values.map(({ title, text, icon: Icon }) => (
            <div key={title} className="card p-6">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-600"><Icon /></span>
              <p className="mt-4 font-display text-xl">{title}</p>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Closing */}
      <section className="rounded-3xl bg-brand-800 px-6 py-14 text-center text-cream">
        <p className="mx-auto max-w-3xl font-display text-2xl leading-snug sm:text-4xl">
          Hi-Look Overseas — different ventures, one vision: quality, trust and progress.
        </p>
        <p className="mt-4 text-cream/80">Thank you for being a part of our journey.</p>
        <Link href="/" className="btn-light mt-8">Start shopping</Link>
      </section>
    </div>
  );
}
