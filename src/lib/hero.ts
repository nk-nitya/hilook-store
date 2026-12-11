// Home page hero slides. Each slide shows pictures of products from its
// category: once you upload real product photos in /admin, they replace the
// sample illustrations below automatically.

export type HeroSlide = {
  eyebrow: string;
  /** wrap one or two words in *stars* to set them in elegant italic */
  title: string;
  text: string;
  cta: string;
  href: string;
  /** products from this category (and its sub-categories) fill the pictures */
  category: string;
  /** background colour and text colour */
  bg: string;
  dark: boolean;
  /** used until the category has enough product photos */
  images: [string, string, string];
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    eyebrow: "The Saree Edit",
    title: "Drapes woven with *tradition*",
    text: "Kanjivaram, Banarasi, handloom cotton and hand block prints, chosen for weddings, festivals and every day.",
    cta: "Shop sarees",
    href: "/category/sarees",
    category: "sarees",
    bg: "#702d3b",
    dark: true,
    images: ["/catalogue/kanjivaram-silk-saree-1.svg", "/catalogue/banarasi-silk-saree-2.svg", "/catalogue/georgette-party-wear-saree-2.svg"],
  },
  {
    eyebrow: "Fashion Jewellery",
    title: "Little details, *big moments*",
    text: "Jhumkas, kundan sets, bangles and statement rings to finish every look.",
    cta: "Shop jewellery",
    href: "/category/fashion-jewellery",
    category: "fashion-jewellery",
    bg: "#e8d8c8",
    dark: false,
    images: ["/catalogue/kundan-choker-necklace-set-1.svg", "/catalogue/kundan-gold-tone-jhumkas-1.svg", "/catalogue/glass-bangle-set-1.svg"],
  },
  {
    eyebrow: "Made by hand",
    title: "Crochet, stitch by *loving stitch*",
    text: "Throws, coasters, totes, toys and beanies, each one crocheted by hand.",
    cta: "Shop crochet",
    href: "/category/crochet",
    category: "crochet",
    bg: "#efe3e1",
    dark: false,
    images: ["/catalogue/granny-square-crochet-throw-1.svg", "/catalogue/crochet-teddy-bear-1.svg", "/catalogue/crochet-market-tote-2.svg"],
  },
  {
    eyebrow: "Home Furnishing",
    title: "Make every corner feel like *home*",
    text: "Block-printed cushion covers, Jaipuri razais, bedsheets and table linen.",
    cta: "Shop home",
    href: "/category/home-furnishing",
    category: "home-furnishing",
    bg: "#a66b70",
    dark: true,
    images: ["/catalogue/block-print-cotton-cushion-cover-1.svg", "/catalogue/jaipuri-razai-double-1.svg", "/catalogue/velvet-embroidered-cushion-cover-1.svg"],
  },
  {
    eyebrow: "Purses & Handicrafts",
    title: "Crafted to be carried and *cherished*",
    text: "Potlis, clutches and handbags, plus brass, wood and folk art for gifting.",
    cta: "Explore handicrafts",
    href: "/category/handicrafts",
    category: "handicrafts",
    bg: "#e3d0b1",
    dark: false,
    images: ["/catalogue/zardozi-potli-bag-1.svg", "/catalogue/brass-diya-set-of-4-1.svg", "/catalogue/hand-carved-wooden-elephant-1.svg"],
  },
];
