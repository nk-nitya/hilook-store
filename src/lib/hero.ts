// Home page hero slides. A slide only shows while its category has products.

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
  /** large and small picture; other photos of the category step in if these leave the shop */
  images: [string, string];
  /** a "coming soon" slide: pictures are veiled and there is nothing to buy */
  soon?: boolean;
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    eyebrow: "The Saree Edit",
    title: "Drapes rich in *tradition*",
    text: "Rich colours, patterned borders and tassels, chosen for festivals, family days and every day.",
    cta: "Shop sarees",
    href: "/category/sarees",
    category: "sarees",
    bg: "#efdfe0",
    dark: false,
    images: ["/products/black-rose-pink-saree/2.webp", "/products/bottle-green-rose-pink-saree/2.webp"],
  },
  {
    eyebrow: "Necklaces",
    title: "Colour, strung *by hand*",
    text: "Beaded strands, layered pieces and bold fringes to finish any neckline.",
    cta: "Shop necklaces",
    href: "/category/necklace-sets",
    category: "necklace-sets",
    bg: "#e8d8c8",
    dark: false,
    images: ["/products/green-pearl-drop-necklace/2.webp", "/products/red-white-floral-necklace-set/3.webp"],
  },
  {
    eyebrow: "Earrings",
    title: "Little mosaics, *big moments*",
    text: "Brass and resin mosaic earrings, beaded hoops and swinging tassels.",
    cta: "Shop earrings",
    href: "/category/earrings",
    category: "earrings",
    bg: "#ecd9cf",
    dark: false,
    images: ["/products/red-turquoise-diamond-earrings/1.webp", "/products/yellow-orange-beaded-hoops/3.webp"],
  },
  {
    eyebrow: "Matching sets",
    title: "Necklace and earrings, *made to match*",
    text: "Beaded sets that take care of the whole look, for you or as a gift.",
    cta: "Shop sets",
    href: "/category/necklace-sets",
    category: "necklace-sets",
    bg: "#e3d0b1",
    dark: false,
    images: ["/products/yellow-red-flower-beaded-set/1.webp", "/products/black-gold-flower-slim-strand-set/3.webp"],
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
    images: ["/catalogue/granny-square-crochet-throw-1.svg", "/catalogue/crochet-teddy-bear-1.svg"],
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
    images: ["/catalogue/block-print-cotton-cushion-cover-1.svg", "/catalogue/jaipuri-razai-double-1.svg"],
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
    images: ["/catalogue/zardozi-potli-bag-1.svg", "/catalogue/brass-diya-set-of-4-1.svg"],
  },
];

/** Last slide, shown while some categories have nothing to buy yet. */
export const SOON_SLIDE: Omit<HeroSlide, "images"> = {
  eyebrow: "Coming soon",
  title: "More *beautiful things* on the way",
  text: "New collections are coming to Hi-Look. Take a peek at what is next.",
  cta: "See what is coming",
  href: "/#coming-soon",
  category: "",
  bg: "#4a1c27",
  dark: true,
  soon: true,
};
