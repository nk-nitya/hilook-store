"use client";
import { useState } from "react";
import { Gallery } from "@/components/gallery";
import { Doily } from "./doily";

const TYPES = [["Bag or purse", "Totes, slings, potlis"], ["Blanket or throw", "Baby, single, sofa"], ["Soft toy", "Teddies, animals, dolls"], ["Something to wear", "Tops, caps, shawls"], ["Home décor", "Cushions, coasters, runners"], ["Something else", "Tell us your idea"]];
const YARN = [["Cream", "#efe3cd"], ["Blush", "#dfb0ae"], ["Rose", "#a66b70"], ["Burgundy", "#702d3b"], ["Mustard", "#cf9a3c"], ["Sage", "#93a287"], ["Teal", "#2f6f73"], ["Sky", "#9dbcd0"], ["Navy", "#2b3a5c"], ["Lilac", "#b6a3c9"], ["Brown", "#7b5239"], ["Black", "#2a2526"]];
const STEPS = [["Tell us your idea", "Choose a type, colours and size. Add a photo if you have one."], ["Get your price", "We reply with a price and how long it takes."], ["Pay half and we start", "Nothing is made until you say yes to the price."], ["See it, then pay the rest", "We send a photo of your finished piece before it ships."]];

function Yarn({ c, on, big = false }: { c: string; on?: boolean; big?: boolean }) {
  return (
    <span className={`relative block overflow-hidden rounded-full ${big ? "h-14 w-14" : "h-11 w-11"} ${on ? "ring-2 ring-brand-600 ring-offset-2 ring-offset-white" : "ring-1 ring-black/10"}`} style={{ background: c }}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full" fill="none" strokeWidth="1.4">
        <g stroke="rgba(255,255,255,.38)"><path d="M-2 20C12 6 30 4 48 14M-2 27C14 11 32 10 50 21M-1 34C15 18 34 17 50 28M2 41C18 26 36 25 50 35" /></g>
        <g stroke="rgba(0,0,0,.2)"><path d="M-2 23C12 9 31 7 49 17M-2 30C14 14 33 13 50 24M0 37C16 22 35 21 50 31M12 2C24 14 30 30 28 50M20 0C32 13 37 30 35 50" /></g>
      </svg>
      <span className="absolute inset-0 rounded-full shadow-[inset_-5px_-6px_10px_rgba(0,0,0,.22),inset_4px_4px_8px_rgba(255,255,255,.25)]" />
    </span>
  );
}
function Colours({ big }: { big?: boolean }) {
  const [sel, setSel] = useState(["Cream", "Rose", "Sage"]);
  return (
    <div className="grid max-w-xl grid-cols-4 justify-items-center gap-x-4 gap-y-4 sm:grid-cols-6">
      {YARN.map(([n, c]) => (
        <button key={n} type="button" onClick={() => setSel((s) => s.includes(n) ? s.filter((x) => x !== n) : [...s, n].slice(-3))} className="flex w-14 flex-col items-center gap-1.5">
          <Yarn c={c} on={sel.includes(n)} big={big} /><span className={`text-xs ${sel.includes(n) ? "font-semibold text-brand-700" : "text-muted"}`}>{n}</span>
        </button>
      ))}
    </div>
  );
}
const Title = ({ n, t, h }: { n?: string; t: string; h?: string }) => (
  <div className="mb-4 flex items-baseline gap-3">{n && <span className="accent text-3xl text-gold">{n}</span>}<div><h2 className="font-display text-xl">{t}</h2>{h && <p className="text-sm text-muted">{h}</p>}</div></div>
);
const Upload = () => (
  <div className="grid grid-cols-3 gap-3">
    <div className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-gold/70 bg-cream text-center text-sm text-brand-700"><span><span className="block text-2xl">+</span>Add photo</span></div>
    {[1, 2].map((i) => <div key={i} className="aspect-square rounded-xl border border-dashed border-sand bg-cream/50" />)}
  </div>
);
const F = ({ l, p, c = "" }: { l: string; p: string; c?: string }) => <label className={`block ${c}`}><span className="label">{l}</span><input className="input py-2.5" placeholder={p} /></label>;

function A() {
  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-[2rem] bg-brand-700 p-10 text-cream">
        <div className="absolute -top-28 -right-20 w-[480px] text-gold/45"><Doily className="w-full" /></div>
        <div className="relative max-w-xl">
          <p className="text-[11px] font-semibold tracking-[0.32em] text-gold-light uppercase">Made to order</p>
          <h1 className="mt-3 font-display text-5xl">Your crochet, <em className="accent text-gold-light">your way</em></h1>
          <p className="mt-3 text-cream/80">Tell us what you have in mind. We reply with a price and a date, and start only when you say yes.</p>
        </div>
      </section>
      <ol className="grid gap-6 md:grid-cols-4">{STEPS.map(([t, d], i) => <li key={t} className="border-t-2 border-gold/60 pt-4"><span className="accent text-3xl text-brand-500">{i + 1}</span><p className="font-semibold">{t}</p><p className="text-sm text-muted">{d}</p></li>)}</ol>
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="card p-6"><Title t="What shall we make?" />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{TYPES.map(([t, d], i) => <div key={t} className={`rounded-xl border p-4 ${i === 0 ? "border-brand-600 bg-brand-50 text-brand-700" : "border-sand bg-white"}`}><p className="font-semibold">{t}</p><p className="text-xs text-muted">{d}</p></div>)}</div></section>
          <section className="card p-6"><Title t="Choose up to 3 colours" h="Or add a photo and we will match it as closely as we can." /><Colours /></section>
          <section className="card grid gap-6 p-6 md:grid-cols-2"><div className="space-y-4"><F l="Size" p="About 35 x 38 cm" /><F l="How many?" p="1" /><F l="Needed by (optional)" p="14 February 2027" /></div><div><span className="label">Photos of what you like</span><Upload /></div></section>
        </div>
        <aside className="h-fit space-y-4 rounded-[1.75rem] border border-sand bg-white/80 p-6 shadow-[0_30px_60px_-40px_rgba(74,28,39,0.6)]">
          <h2 className="font-display text-2xl">Your <em className="accent text-brand-600">request</em></h2>
          <dl className="space-y-2 text-sm">{[["Piece", "Bag or purse"], ["Colours", "Cream, Rose, Sage"], ["Size", "About 35 x 38 cm"], ["Quantity", "1"]].map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>)}</dl>
          <p className="border-t border-sand pt-4 text-sm text-muted">Asking for a price is free. If you say yes, you pay half to start and half before it ships.</p>
          <button className="btn w-full py-3.5">Ask for a price</button>
        </aside>
      </div>
    </div>
  );
}
function B() {
  return (
    <div className="grid lg:min-h-[640px] overflow-hidden rounded-[2rem] border border-sand bg-white shadow-[0_40px_80px_-50px_rgba(74,28,39,.6)] lg:grid-cols-[400px_1fr]">
      <aside className="relative overflow-hidden bg-brand-800 p-7 sm:p-10 text-cream">
        <div className="absolute -right-40 -bottom-72 w-[520px] text-gold/35 max-lg:-top-24 max-lg:-right-32 max-lg:bottom-auto max-lg:w-72"><Doily className="w-full" /></div>
        <div className="relative"><p className="text-[11px] font-semibold tracking-[0.32em] text-gold-light uppercase">Custom crochet</p>
          <h1 className="mt-3 font-display text-4xl leading-tight">Made for you, <em className="accent text-gold-light">stitch by stitch</em></h1>
          <ol className="mt-10 hidden space-y-5 lg:block">{["The piece", "Colours", "Size and photos", "Your details"].map((t, i) => <li key={t} className={`flex items-center gap-4 ${i > 1 ? "text-cream/60" : ""}`}><span className={`grid h-9 w-9 place-items-center rounded-full border text-sm ${i === 0 ? "border-gold bg-gold text-brand-900" : i === 1 ? "border-gold-light text-gold-light" : "border-cream/30"}`}>{i === 0 ? "✓" : i + 1}</span><span><span className="block font-medium">{t}</span>{i === 0 && <span className="text-sm text-cream/70">Bag or purse</span>}</span></li>)}</ol></div>
      </aside>
      <div className="flex flex-col justify-between p-7 sm:p-12">
        <div><p className="eyebrow">Step 2 of 4</p><h2 className="mt-2 font-display text-4xl">Which colours do you love?</h2><p className="mt-2 mb-8 text-muted">Pick up to 3. You can also ask us to match a photo in the next step.</p><Colours big />
          <label className="mt-8 flex items-center gap-3 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-600" /> I am not sure, please suggest colours</label></div>
        <div className="mt-10 flex items-center justify-between border-t border-sand pt-6"><button className="btn-outline">Back</button><p className="hidden text-sm text-muted sm:block">Asking for a price is free</p><button className="btn px-10">Next</button></div>
      </div>
    </div>
  );
}
function C() {
  return (
    <div className="relative mx-[calc(50%-50vw)] -my-6 overflow-hidden bg-sand py-14">
      <div className="absolute -top-32 -left-40 w-[620px] text-brand-600/25"><Doily className="w-full" /></div><div className="absolute -right-52 -bottom-52 w-[700px] text-brand-600/25"><Doily className="w-full" /></div>
      <div className="relative mx-auto max-w-4xl rounded-[1.5rem] bg-[#fffdf9] p-4 shadow-[0_50px_90px_-50px_rgba(74,28,39,.75)]">
        <div className="rounded-[1rem] border-2 border-dashed border-brand-500/60 p-5 sm:p-10">
          <div className="text-center"><p className="eyebrow">Hi-Look order card</p><h1 className="mt-2 font-display text-5xl">Dear maker, <em className="accent text-brand-600">please crochet me...</em></h1><div className="ornament mt-4">✦</div></div>
          <div className="mt-8 space-y-9">
            <section><Title n="1" t="The piece" /><div className="flex flex-wrap gap-2.5">{TYPES.map(([t], i) => <span key={t} className={`rounded-full border px-5 py-2 text-sm ${i === 0 ? "border-brand-600 bg-brand-600 text-white" : "border-gold/60"}`}>{t}</span>)}</div></section>
            <section><Title n="2" t="In these colours" h="Up to 3" /><Colours /></section>
            <section><Title n="3" t="A little more detail" /><div className="grid gap-6 md:grid-cols-2"><div className="space-y-4"><F l="Size" p="About 35 x 38 cm" /><F l="Needed by (optional)" p="14 February 2027" /></div><div><span className="label">Photos of what you like</span><Upload /></div></div></section>
          </div>
          <div className="mt-9 flex items-center justify-between border-t-2 border-dashed border-brand-500/40 pt-6"><p className="max-w-xs text-sm text-muted">Free to ask. We reply with a price and a date before you pay anything.</p><button className="btn px-10 py-3.5">Send my card</button></div>
        </div>
      </div>
    </div>
  );
}
function Pre({ two }: { two: boolean }) {
  const images = [1, 2, 3].map((i) => ({ id: String(i), product_id: "", url: `/mockphotos/${i}.webp`, alt: null, sort_order: i }));
  return (
    <div className="grid gap-16 md:grid-cols-2">
      <Gallery images={images} name="" />
      <div className="space-y-5">
        <p className="text-sm text-muted">Home / Fashion Jewellery / Earrings</p>
        <h1 className="font-display text-5xl leading-tight">Black Multicolour Fringe Hoops</h1>
        <p className="text-2xl font-semibold">₹000 <span className="text-xs font-normal text-muted">incl. of all taxes (sample price)</span></p>
        {two ? (
          <div className="overflow-hidden rounded-2xl border border-gold/60 bg-white">
            <div className="relative overflow-hidden bg-brand-700 px-6 py-4 text-cream"><div className="pattern-jaali absolute inset-0 opacity-20" /><p className="relative font-display text-xl">Prebook the <em className="accent text-gold-light">next batch</em></p><p className="relative text-sm text-cream/80">This piece is sold out, and more are coming.</p></div>
            <div className="space-y-5 p-6">
              <ol className="relative grid grid-cols-3 text-center text-sm before:absolute before:top-3 before:right-[16%] before:left-[16%] before:h-px before:bg-gold">{[["Today", "You prebook"], ["Up to 20 Jan", "We get it ready"], ["By 27 Jan", "It ships to you"]].map(([a, b], i) => <li key={a} className="relative"><span className={`mx-auto mb-2 block h-6 w-6 rounded-full border-2 ${i === 0 ? "border-brand-600 bg-brand-600" : "border-gold bg-white"}`} /><span className="font-semibold">{a}</span><span className="block text-xs text-muted">{b}</span></li>)}</ol>
              <button className="btn w-full py-3.5">Prebook now</button><p className="text-center text-xs text-muted">Cancel free any time before it ships. If we miss the date, you can have a full refund.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4"><p className="flex items-center gap-2 text-sm"><span className="rounded-full bg-gold-light px-3 py-1 text-xs font-semibold text-brand-800">Prebook</span>Sold out now. Ships by <strong>27 January 2027</strong></p><div className="flex items-center gap-3"><button className="btn px-10">Prebook now</button><button className="btn-outline">Add to cart</button></div><p className="text-xs text-muted">Cancel free any time before it ships. If we miss the date, you can have a full refund.</p></div>
        )}
        <div className="pt-2"><h2 className="eyebrow mb-2">Description</h2><p className="text-sm leading-relaxed text-muted">Beaded hoop earrings with a long fringe in black, red, white and green.</p></div>
      </div>
    </div>
  );
}
export function Mock({ v }: { v: string }) {
  if (v === "a") return <A />; if (v === "b") return <B />; if (v === "c") return <C />;
  return <Pre two={v === "p2"} />;
}
