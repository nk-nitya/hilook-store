// Branded opening animation, shown at most once every 30 minutes. It is plain
// HTML + CSS, so it plays before any JavaScript loads and lifts itself away
// after about 1.6 seconds. Repeat visits and reduced-motion users skip it.

import { LogoWords } from "../logo";
import { TAGLINE } from "@/lib/brand";

const MARK = "/brand/hilook-mark.svg";

/**
 * Runs in <head> before paint: skip the preloader if it played in the last
 * 30 minutes. Kept in localStorage (not per tab), because product pages open
 * in a new tab and should appear straight away.
 */
export const preloaderScript = `try{var d=document.documentElement;if(!d.dataset.intro){d.dataset.intro='1';var t=+localStorage.getItem('hl-intro')||0,n=Date.now();if(n-t<18e5||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('no-intro')}else{localStorage.setItem('hl-intro',String(n))}}}catch(e){}`;

export function Preloader() {
  return (
    <div id="preloader" aria-hidden className="preloader">
      <div className="pattern-jaali absolute inset-0 opacity-10" />
      <div className="relative flex flex-col items-center">
        <span
          className="preloader-mark logo-mask block h-24 sm:h-28"
          style={{ maskImage: `url(${MARK})`, WebkitMaskImage: `url(${MARK})`, aspectRatio: "1201 / 1194" }}
        />
        <LogoWords size="xl" className="preloader-word text-cream" />
        <span className="preloader-tagline tagline mt-6 block text-3xl text-gold-light sm:text-4xl">{TAGLINE}</span>
        <span className="preloader-line mt-6 block h-px w-40 bg-gold" />
      </div>
    </div>
  );
}
