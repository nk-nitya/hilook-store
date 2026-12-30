import type { ReactNode } from "react";

/** Pen-drawn craft doodles, each on a 100 x 100 sheet with slightly uneven lines. */
const DOODLES = {
  yarn: "M50 18C69 16 84 31 83 50C83 69 67 83 49 82C30 82 17 67 18 49C18 32 32 19 50 18M24 34C42 30 64 42 77 66M19 47C36 42 58 53 69 76M35 22C54 24 74 36 82 53M66 23C48 32 33 52 31 77M78 36C60 42 47 58 45 81M83 78C90 84 96 80 93 73C90 67 82 72 87 81C90 88 97 91 99 90",
  hook: "M14 88C34 66 55 45 76 23M18 92C38 70 59 50 79 28M14 88C12 91 15 94 18 92M76 23C75 14 84 8 90 13C94 17 91 22 87 21M79 28C84 27 88 25 90 21M36 65C38 67 40 69 42 70M41 60C43 62 45 64 47 65",
  flower: "M50 42C57 42 59 49 55 54C50 59 42 55 43 48C44 44 47 42 50 42M48 42C36 30 42 13 51 14C61 15 62 31 53 42M57 46C66 32 83 35 83 45C82 55 67 57 57 52M55 55C70 59 74 75 65 79C55 82 49 69 51 57M46 56C46 72 32 80 25 73C20 65 31 54 43 53M43 49C28 52 15 44 18 35C22 26 37 32 45 43",
  sprig: "M20 92C34 74 46 52 78 12M36 70C24 70 14 62 12 52C24 50 35 58 37 69M43 60C54 66 66 63 72 55C62 49 50 50 44 58M49 49C39 45 34 34 36 25C47 28 52 39 50 48M57 39C66 42 77 38 81 30C72 26 62 29 58 37",
  swirl: "M52 52C48 48 55 43 59 49C63 57 52 65 44 59C34 51 43 35 57 37C73 40 76 61 62 71C44 82 23 66 27 46C31 24 57 16 76 28C88 36 92 50 90 62",
  heart: "M50 82C32 66 16 52 20 35C24 21 42 22 50 38C56 21 76 18 81 34C85 52 66 68 48 84M33 40C34 34 37 32 41 33",
  earring: "M50 8C57 8 58 18 50 21M50 21C49 25 50 28 50 31M50 31C66 46 73 59 67 72C61 84 40 85 33 73C27 60 34 46 50 31M50 45C58 54 61 62 57 68C53 74 46 74 43 68C39 61 43 53 50 45M40 84C39 89 40 93 39 97M50 86C50 91 51 95 50 99M60 84C61 89 60 93 62 97",
  paisley: "M66 14C84 32 86 66 62 82C42 94 18 80 20 58C22 40 42 32 54 42C64 51 56 66 46 63C39 60 41 52 47 53M66 14C50 14 47 27 56 33C68 42 72 56 62 68M27 70C30 77 36 81 43 82",
  star: "M50 20C50 40 50 60 51 80M22 50C40 50 62 50 79 49M31 31C44 44 56 57 70 69M69 30C56 44 44 56 30 70",
  zigzag: "M4 58C10 48 13 42 18 38C22 46 25 55 30 62C35 53 38 45 43 38C47 46 51 55 55 62C60 53 64 45 68 38C73 46 76 54 80 61C85 53 89 46 95 39",
  dots: "M20 40C24 36 28 41 24 44C20 46 17 43 20 40M47 58C51 54 55 59 51 62C47 64 44 61 47 58M74 36C78 32 82 37 78 40C74 42 71 39 74 36",
} as const;

type Doodle = { d: keyof typeof DOODLES; at: string; size: string; color: string };

const PLUM = "text-[#46233f]/60";
const WINE = "text-brand-600/60";
const GOLD = "text-[#a67c3d]/80";

/** Scattered in the margins around the content; the ones marked hidden need a wide screen. */
const SCATTER: Doodle[] = [
  { d: "yarn", at: "left-[3%] top-5 -rotate-6", size: "w-20 sm:w-24", color: WINE },
  { d: "star", at: "left-[17%] top-3 rotate-12 hidden sm:block", size: "w-9", color: GOLD },
  { d: "sprig", at: "left-[27%] top-7 rotate-12 hidden sm:block", size: "w-20", color: PLUM },
  { d: "heart", at: "left-[42%] top-4 -rotate-12", size: "w-11 sm:w-12", color: WINE },
  { d: "flower", at: "left-[54%] top-8 rotate-6 hidden sm:block", size: "w-20", color: GOLD },
  { d: "zigzag", at: "left-[68%] top-3 -rotate-6 hidden sm:block", size: "w-20", color: PLUM },
  { d: "hook", at: "right-[4%] top-5 rotate-3 sm:right-[12%]", size: "w-18 sm:w-20", color: PLUM },
  { d: "paisley", at: "right-[2%] top-10 rotate-12 hidden lg:block", size: "w-20", color: WINE },
  { d: "swirl", at: "left-[1%] top-[44%] hidden xl:block", size: "w-16", color: GOLD },
  { d: "earring", at: "right-[1%] top-[45%] rotate-3 hidden xl:block", size: "w-16", color: PLUM },
  { d: "paisley", at: "left-[3%] bottom-6 -rotate-12", size: "w-18 sm:w-22", color: PLUM },
  { d: "dots", at: "left-[15%] bottom-3 hidden sm:block", size: "w-14", color: WINE },
  { d: "earring", at: "left-[24%] bottom-6 -rotate-6 hidden sm:block", size: "w-20", color: GOLD },
  { d: "swirl", at: "left-[40%] bottom-5 rotate-45", size: "w-14 sm:w-16", color: WINE },
  { d: "hook", at: "left-[54%] bottom-7 rotate-45 hidden sm:block", size: "w-20", color: PLUM },
  { d: "star", at: "left-[68%] bottom-4 hidden sm:block", size: "w-10", color: WINE },
  { d: "sprig", at: "right-[14%] bottom-6 rotate-45 hidden sm:block", size: "w-20", color: GOLD },
  { d: "flower", at: "right-[4%] bottom-5 -rotate-12 sm:right-[2%]", size: "w-20 sm:w-24", color: WINE },
];

/** One loose thread wandering across the page, looping as it goes. */
function Thread({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 1920 120" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={`absolute inset-x-0 h-28 w-full ${className}`}>
      <path d="M-10 70C80 20 150 100 240 74C310 52 292 14 262 30C232 48 300 104 400 82C500 58 560 30 660 62C740 88 770 40 742 26C712 16 706 78 790 88C900 100 960 30 1070 48C1160 62 1180 104 1262 84C1330 66 1318 20 1286 28C1254 40 1300 100 1400 86C1510 68 1560 24 1660 56C1740 82 1830 90 1930 44" />
    </svg>
  );
}

/** White section with hand-drawn lines and craft doodles around its content. */
export function DoodleBand({ children }: { children: ReactNode }) {
  return (
    <section className="relative mx-[calc(50%-50vw)] overflow-hidden bg-white px-[calc(50vw-50%)] py-32 sm:py-36">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Thread className="top-2 text-gold/55" />
        <Thread className="bottom-2 -scale-x-100 text-[#46233f]/25" />
        {SCATTER.map(({ d, at, size, color }, i) => (
          <svg key={i} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`absolute ${at} ${size} ${color}`}>
            <path d={DOODLES[d]} />
          </svg>
        ))}
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}
