import { Doily } from "./doily";
import { Mandala } from "./motion/mandala";

// Prebooking and custom crochet are shown on the site but are not open yet:
// the current stock sells first. Nothing here can be clicked or paid for.

const STEPS = [
  ["You prebook", "Pay online"],
  ["We prepare it", "Date shown first"],
  ["It ships to you", "With tracking"],
];

export const SoonLabel = ({ className = "" }: { className?: string }) => (
  <span className={`rounded-full bg-gold-light px-3 py-1 text-xs font-semibold whitespace-nowrap text-brand-800 ${className}`}>Coming soon</span>
);

/** Under the buy buttons while a product is in stock. */
export function PrebookSoonButton() {
  return (
    <button type="button" disabled className="flex w-full max-w-md cursor-not-allowed items-center justify-between gap-3 rounded-full border border-dashed border-gold px-5 py-2 text-left text-sm">
      <span>Prebook <span className="text-muted">for a later batch</span></span>
      <SoonLabel />
    </button>
  );
}

/** Takes the place of the buy buttons when a product is sold out. */
export function PrebookSoonBox() {
  return (
    <section aria-label="Prebooking, coming soon" className="overflow-hidden rounded-2xl border border-gold/60 bg-white">
      <div className="relative overflow-hidden bg-brand-700 px-6 py-4 text-cream">
        <div aria-hidden className="pattern-craft absolute inset-0 opacity-20" />
        <div className="relative flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl">Prebook the <em className="accent text-gold-light">next batch</em></h2>
            <p className="text-sm text-cream/80">This piece is sold out for now.</p>
          </div>
          <SoonLabel />
        </div>
      </div>
      <div className="space-y-5 p-6">
        <ol className="relative grid grid-cols-3 gap-2 text-center text-sm before:absolute before:inset-x-[16%] before:top-3 before:h-px before:bg-gold">
          {STEPS.map(([title, text]) => (
            <li key={title} className="relative">
              <span aria-hidden className="mx-auto mb-2 block h-6 w-6 rounded-full border-2 border-gold bg-white" />
              <span className="block font-semibold">{title}</span>
              <span className="block text-xs text-muted">{text}</span>
            </li>
          ))}
        </ol>
        <button type="button" disabled className="btn w-full py-3.5">Prebooking opens soon</button>
      </div>
    </section>
  );
}

/** Home page: what is on the way. */
export function ComingSoon() {
  return (
    <section aria-label="Coming soon" className="grid gap-5 md:grid-cols-2">
      <div data-reveal="zoom" className="relative overflow-hidden rounded-[2rem] bg-brand-700 p-7 text-cream sm:p-10">
        <div aria-hidden className="pattern-craft absolute inset-0 opacity-20" />
        <div aria-hidden className="absolute -right-24 -bottom-28 w-56 text-gold/30 sm:-right-28 sm:-bottom-32 sm:w-80"><Mandala className="w-full" /></div>
        <div className="relative max-w-sm">
          <SoonLabel />
          <h2 className="mt-5 font-display text-3xl leading-tight">Prebook the <em className="accent text-gold-light">next batch</em></h2>
          <p className="mt-3 text-cream/80">Missed a piece you love? Soon you can book it from the next batch and know when it ships.</p>
        </div>
      </div>
      <div data-reveal="zoom" className="relative overflow-hidden rounded-[2rem] bg-sand p-7 text-ink sm:p-10">
        <div aria-hidden className="absolute -right-24 -bottom-28 w-56 text-brand-600/20 sm:-right-28 sm:-bottom-32 sm:w-80"><Doily className="w-full" /></div>
        <div className="relative max-w-sm">
          <SoonLabel />
          <h2 className="mt-5 font-display text-3xl leading-tight">Custom crochet, <em className="accent text-brand-600">made for you</em></h2>
          <p className="mt-3 text-muted">Soon you can choose the piece, colours and size, and we will crochet it to order.</p>
        </div>
      </div>
    </section>
  );
}
