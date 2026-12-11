// Home page hero slides. Pictures are the sample catalogue illustrations in
// public/catalogue/. Swap in your own photos (any image link) when ready.

export type HeroSlide = {
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  /** background colour and text colour */
  bg: string;
  dark: boolean;
  images: [string, string, string];
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    eyebrow: "The Saree Edit",
    title: "Drapes woven with tradition",
    text: "Kanjivaram, Banarasi, handloom cotton and hand block prints, chosen for weddings, festivals and every day.",
    cta: "Shop sarees",
    href: "/category/sarees",
    bg: "#5e0c1e",
    dark: true,
    images: ["/catalogue/kanjivaram-silk-saree-1.svg", "/catalogue/banarasi-silk-saree-2.svg", "/catalogue/georgette-party-wear-saree-2.svg"],
  },
  {
    eyebrow: "Fashion Jewellery",
    title: "Little details, big moments",
    text: "Jhumkas, kundan sets, bangles and statement rings to finish every look.",
    cta: "Shop jewellery",
    href: "/category/fashion-jewellery",
    bg: "#efe3d3",
    dark: false,
    images: ["/catalogue/kundan-choker-necklace-set-1.svg", "/catalogue/kundan-gold-tone-jhumkas-1.svg", "/catalogue/glass-bangle-set-1.svg"],
  },
  {
    eyebrow: "Made by hand",
    title: "Crochet, stitch by loving stitch",
    text: "Throws, coasters, totes, toys and beanies, each one crocheted by hand.",
    cta: "Shop crochet",
    href: "/category/crochet",
    bg: "#dfe8e2",
    dark: false,
    images: ["/catalogue/granny-square-crochet-throw-1.svg", "/catalogue/crochet-teddy-bear-1.svg", "/catalogue/crochet-market-tote-2.svg"],
  },
  {
    eyebrow: "Home Furnishing",
    title: "Make every corner feel like home",
    text: "Block-printed cushion covers, Jaipuri razais, bedsheets and table linen.",
    cta: "Shop home",
    href: "/category/home-furnishing",
    bg: "#24467a",
    dark: true,
    images: ["/catalogue/block-print-cotton-cushion-cover-1.svg", "/catalogue/jaipuri-razai-double-1.svg", "/catalogue/velvet-embroidered-cushion-cover-1.svg"],
  },
  {
    eyebrow: "Purses & Handicrafts",
    title: "Crafted to be carried and cherished",
    text: "Potlis, clutches and handbags, plus brass, wood and folk art for gifting.",
    cta: "Explore handicrafts",
    href: "/category/handicrafts",
    bg: "#f3e2d4",
    dark: false,
    images: ["/catalogue/zardozi-potli-bag-1.svg", "/catalogue/brass-diya-set-of-4-1.svg", "/catalogue/hand-carved-wooden-elephant-1.svg"],
  },
];
