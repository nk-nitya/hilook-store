// The sample catalogue: categories, sub-categories and products.
// Every product costs ₹1 (100 paise) for testing. Change prices in /admin.
// Run `node scripts/generate-catalogue.mjs` after editing this file.

import * as art from "./art.mjs";

export const PRICE_PAISE = 100;

// Top-level categories (shown in the navbar) and their sub-categories.
export const CATEGORIES = [
  {
    slug: "sarees", name: "Sarees", blurb: "Silk, cotton and party-wear sarees, woven and printed by hand.",
    subs: [
      { slug: "silk-sarees", name: "Silk Sarees" },
      { slug: "cotton-sarees", name: "Cotton Sarees" },
      { slug: "georgette-chiffon-sarees", name: "Georgette & Chiffon" },
      { slug: "printed-sarees", name: "Printed Sarees" },
    ],
  },
  {
    slug: "fashion-jewellery", name: "Fashion Jewellery", blurb: "Jhumkas, necklace sets, bangles and rings for every occasion.",
    subs: [
      { slug: "earrings", name: "Earrings" },
      { slug: "necklace-sets", name: "Necklace Sets" },
      { slug: "bangles-bracelets", name: "Bangles & Bracelets" },
      { slug: "rings", name: "Rings" },
    ],
  },
  {
    slug: "handicrafts", name: "Handicrafts", blurb: "Brass, wood, folk art and pottery made by Indian artisans.",
    subs: [
      { slug: "brass-metal-crafts", name: "Brass & Metal" },
      { slug: "wooden-crafts", name: "Wooden Crafts" },
      { slug: "wall-art", name: "Paintings & Wall Art" },
      { slug: "pottery", name: "Pottery & Terracotta" },
    ],
  },
  {
    slug: "crochet", name: "Crochet", blurb: "Hand-crocheted décor, toys, bags and wearables.",
    subs: [
      { slug: "crochet-home-decor", name: "Crochet Home Décor" },
      { slug: "crochet-toys", name: "Crochet Toys" },
      { slug: "crochet-bags", name: "Crochet Bags" },
      { slug: "crochet-wearables", name: "Crochet Wearables" },
    ],
  },
  {
    slug: "purses", name: "Purses", blurb: "Handbags, clutches, potlis and sling bags.",
    subs: [
      { slug: "handbags", name: "Handbags" },
      { slug: "clutches", name: "Clutches" },
      { slug: "potli-bags", name: "Potli Bags" },
      { slug: "sling-bags", name: "Sling Bags" },
    ],
  },
  {
    slug: "accessories", name: "Accessories", blurb: "Stoles, hair accessories and beauty essentials.",
    subs: [
      { slug: "scarves-stoles", name: "Scarves & Stoles" },
      { slug: "hair-accessories", name: "Hair Accessories" },
      { slug: "cosmetics", name: "Beauty & Cosmetics" },
    ],
  },
  {
    slug: "home-furnishing", name: "Home Furnishing", blurb: "Cushion covers, blankets, bedsheets and table linen.",
    subs: [
      { slug: "cushion-covers", name: "Cushion Covers" },
      { slug: "blankets", name: "Blankets & Throws" },
      { slug: "bedsheets", name: "Bedsheets" },
      { slug: "table-linen", name: "Table Linen" },
    ],
  },
];

const care = {
  silk: "Dry clean only. Store wrapped in a muslin cloth.",
  cotton: "Hand wash separately in cold water. Dry in shade.",
  jewellery: "Keep away from water, perfume and moisture. Store in the pouch provided.",
  crochet: "Hand wash gently in cold water. Dry flat.",
  wood: "Wipe with a soft dry cloth.",
};

// img: list of pictures. Each is [drawing function, options].
// variants: [name, skuSuffix, stock]
export const PRODUCTS = [
  // ---------------- Sarees ----------------
  {
    slug: "kanjivaram-silk-saree", name: "Kanjivaram Silk Saree", cat: "silk-sarees", sku: "HL-SAR-101", featured: true, weight: 900,
    details: { Fabric: "Pure silk with zari border", Length: "5.5 m saree + 0.8 m blouse piece", Occasion: "Weddings and festivals", Care: care.silk },
    text: "A rich Kanjivaram silk saree with a contrast temple border and woven gold zari buttis across the body. The pallu carries bold zari stripes.",
    variants: [["Maroon with Gold", "MAR", 6], ["Emerald with Gold", "EMR", 6]],
    img: [
      [art.saree, { bg: "#f2dccf", body: { kind: "buttis", base: "#7d1428", motif: "#d9b45a" }, border: "#1f5a3a" }],
      [art.saree, { bg: "#dbe8dc", body: { kind: "buttis", base: "#1f6b4f", motif: "#d9b45a" }, border: "#7d1428" }],
    ],
  },
  {
    slug: "banarasi-silk-saree", name: "Banarasi Silk Saree", cat: "silk-sarees", sku: "HL-SAR-102", featured: false, weight: 850,
    details: { Fabric: "Banarasi art silk", Length: "5.5 m saree + 0.8 m blouse piece", Occasion: "Festive and party wear", Care: care.silk },
    text: "Banarasi silk saree with woven paisley motifs and a classic gold border. Light enough to drape all day.",
    variants: [["Royal Blue", "BLU", 5], ["Mustard", "MUS", 5]],
    img: [
      [art.saree, { bg: "#dfe3f0", body: { kind: "paisley", base: "#1d3a7a", motif: "#d9b45a" }, border: "#b0213a" }],
      [art.saree, { bg: "#f3e6c8", body: { kind: "paisley", base: "#c98a1a", motif: "#7d1428" }, border: "#7d1428" }],
    ],
  },
  {
    slug: "handloom-cotton-saree", name: "Handloom Cotton Saree", cat: "cotton-sarees", sku: "HL-SAR-103", featured: true, weight: 650,
    details: { Fabric: "Handloom cotton", Length: "5.5 m saree + 0.8 m blouse piece", Occasion: "Daily and office wear", Care: care.cotton },
    text: "Soft, breathable handloom cotton saree with a striped pallu and woven border. Perfect for everyday elegance.",
    variants: [["Indigo", "IND", 8], ["Off-white with Red", "OWR", 8]],
    img: [
      [art.saree, { bg: "#dde6ef", body: { kind: "checks", base: "#2c4a7a", motif: "#9fb6d6", size: 70 }, border: "#e8dcc4", zari: "#b0213a" }],
      [art.saree, { bg: "#f1e2da", body: { kind: "plain", base: "#f3ead8" }, border: "#b0213a" }],
    ],
  },
  {
    slug: "georgette-party-wear-saree", name: "Georgette Party Wear Saree", cat: "georgette-chiffon-sarees", sku: "HL-SAR-104", featured: false, weight: 550,
    details: { Fabric: "Georgette with sequin work", Length: "5.5 m saree + 0.8 m blouse piece", Occasion: "Parties and receptions", Care: "Dry clean recommended." },
    text: "Flowing georgette saree with all-over sequin sparkle and a shimmering border.",
    variants: [["Wine", "WIN", 6], ["Teal", "TEA", 6]],
    img: [
      [art.saree, { bg: "#eed9df", body: { kind: "sequins", base: "#6b1631", motif: "#a3304f", size: 26 }, border: "#3a0b1a" }],
      [art.saree, { bg: "#d6e9e7", body: { kind: "sequins", base: "#11605e", motif: "#2a8c88", size: 26 }, border: "#0a3b3a" }],
    ],
  },
  {
    slug: "bagru-block-print-mulmul-saree", name: "Bagru Block Print Mulmul Saree", cat: "printed-sarees", sku: "HL-SAR-105", featured: false, weight: 500,
    details: { Fabric: "Mulmul cotton, hand block printed", Length: "5.5 m saree + 0.8 m blouse piece", Occasion: "Summer and casual wear", Care: care.cotton },
    text: "Feather-light mulmul saree hand block printed with natural dyes by Bagru artisans.",
    variants: [],
    img: [[art.saree, { bg: "#f3eadb", body: { kind: "blockprint", base: "#f4e9d4", motif: "#a14a2a", accent: "#2c4a3a" }, border: "#2c4a3a", zari: "#e2c690" }]],
  },

  // ---------------- Fashion Jewellery ----------------
  {
    slug: "oxidised-silver-jhumkas", name: "Oxidised Silver Jhumkas", cat: "earrings", sku: "HL-JEW-101", featured: true, weight: 40,
    details: { Material: "Oxidised German silver alloy", Length: "6 cm", Closure: "Hook", Care: care.jewellery },
    text: "Lightweight oxidised jhumkas with a stone stud and pearl drops. Goes with sarees, kurtas and denims alike.",
    variants: [],
    img: [[art.jhumkas, { bg: "#e6e3e0", oxidised: true, gem: "#1f6b4f" }]],
  },
  {
    slug: "kundan-gold-tone-jhumkas", name: "Kundan Gold-tone Jhumkas", cat: "earrings", sku: "HL-JEW-102", featured: false, weight: 45,
    details: { Material: "Gold-plated brass with kundan stones", Length: "5.5 cm", Closure: "Push back", Care: care.jewellery },
    text: "Gold-tone jhumkas with ruby-red kundan stones and a row of faux pearls.",
    variants: [["Ruby Red", "RED", 15], ["Emerald Green", "GRN", 15]],
    img: [
      [art.jhumkas, { bg: "#f2dfd6", gem: "#b0213a" }],
      [art.jhumkas, { bg: "#dcebe0", gem: "#1f6b4f" }],
    ],
  },
  {
    slug: "kundan-choker-necklace-set", name: "Kundan Choker Necklace Set", cat: "necklace-sets", sku: "HL-JEW-103", featured: true, weight: 150,
    details: { Material: "Gold-plated alloy, kundan and faux pearls", Includes: "Choker necklace and pair of earrings", Closure: "Adjustable dori", Care: care.jewellery },
    text: "Bridal-style kundan choker with green drops and a matching pair of earrings.",
    variants: [],
    img: [[art.necklace, { bg: "#efe0cf", gem: "#1f6b4f" }]],
  },
  {
    slug: "glass-bangle-set", name: "Glass Bangle Set", cat: "bangles-bracelets", sku: "HL-JEW-104", featured: false, weight: 200,
    details: { Material: "Glass with gold-tone metal kadas", Pieces: "Set of 24 (12 per hand)", "Size guide": "2.4 = small, 2.6 = medium, 2.8 = large", Care: "Handle with care. Glass can break." },
    text: "Colourful festive glass bangles paired with gold-tone kadas.",
    variants: [["2.4", "24", 10], ["2.6", "26", 10], ["2.8", "28", 10]],
    img: [[art.bangles, { bg: "#f4e3e0", colors: ["gold", "#b0213a", "#1f5a8a", "gold", "#b0213a", "#2f7a4a"] }]],
  },
  {
    slug: "adjustable-cocktail-ring", name: "Adjustable Cocktail Ring", cat: "rings", sku: "HL-JEW-105", featured: false, weight: 20,
    details: { Material: "Gold-plated brass with glass stones", Size: "Free size (adjustable)", Care: care.jewellery },
    text: "Statement cocktail ring with a faceted centre stone surrounded by a halo of small stones.",
    variants: [["Amethyst Purple", "PUR", 12], ["Ruby Red", "RED", 12]],
    img: [
      [art.ring, { bg: "#e9e0ee", gem: "#6b2a8f" }],
      [art.ring, { bg: "#f2dede", gem: "#b0213a" }],
    ],
  },

  // ---------------- Handicrafts ----------------
  {
    slug: "brass-diya-set-of-4", name: "Brass Diya Set of 4", cat: "brass-metal-crafts", sku: "HL-HAN-101", featured: true, weight: 400,
    details: { Material: "Solid brass", Size: "Each diya 9 cm wide, 4 cm tall", Includes: "4 diyas", Care: "Polish with lemon and salt or brass cleaner." },
    text: "Traditional hand-finished brass diyas for pooja and festive decor.",
    variants: [],
    img: [[art.diyas, { bg: "#3a2422" }]],
  },
  {
    slug: "hand-carved-wooden-elephant", name: "Hand-carved Wooden Elephant", cat: "wooden-crafts", sku: "HL-HAN-102", featured: false, weight: 600,
    details: { Material: "Sheesham wood, hand painted", Care: care.wood },
    text: "Hand-carved wooden elephant with a painted saddle cloth. A good-luck piece for shelves and gifting.",
    variants: [["Small (6 inch)", "S", 8], ["Large (10 inch)", "L", 5]],
    img: [[art.elephant, { bg: "#efe3d3" }]],
  },
  {
    slug: "madhubani-fish-painting", name: "Madhubani Fish Painting", cat: "wall-art", sku: "HL-HAN-103", featured: false, weight: 500,
    details: { Medium: "Natural colours on handmade paper", Frame: "Wooden frame with glass", Care: "Keep away from direct sunlight and damp walls." },
    text: "Folk art painting of a pair of fish, a symbol of prosperity, framed and ready to hang.",
    variants: [["A4 (8 x 12 inch)", "A4", 6], ["A3 (12 x 16 inch)", "A3", 4]],
    img: [[art.fishArt, { bg: "#e9e2d6" }]],
  },
  {
    slug: "hand-painted-terracotta-vase", name: "Hand-painted Terracotta Vase", cat: "pottery", sku: "HL-HAN-104", featured: false, weight: 900,
    details: { Material: "Terracotta clay, hand painted", Size: "Height 30 cm", Care: "For dry flowers only. Wipe with a dry cloth." },
    text: "Earthy terracotta vase with hand-painted dot and chevron bands.",
    variants: [],
    img: [[art.vase, { bg: "#e7ddd0" }]],
  },

  // ---------------- Crochet ----------------
  {
    slug: "granny-square-crochet-throw", name: "Granny Square Crochet Throw", cat: "crochet-home-decor", sku: "HL-CRO-101", featured: true, weight: 1100,
    details: { Material: "Soft acrylic yarn", Size: "50 x 60 inches", "Made by": "Hand-crocheted, takes about 3 weeks", Care: care.crochet },
    text: "Colourful hand-crocheted granny square throw for sofas and beds.",
    variants: [],
    img: [[art.grannyThrow, { bg: "#eee6dc", colors: ["#e0a3a8", "#f2c46d", "#7fb7a4", "#8fa6d6", "#c97b5a"], edge: "#f6efe2" }]],
  },
  {
    slug: "crochet-coaster-set-of-4", name: "Crochet Coaster Set of 4", cat: "crochet-home-decor", sku: "HL-CRO-102", featured: false, weight: 120,
    details: { Material: "Cotton yarn", Size: "Each 10 cm across", Includes: "4 coasters", Care: care.crochet },
    text: "Round crochet coasters in soft pastel shades. Protects tables and looks lovely.",
    variants: [],
    img: [[art.coasters, { bg: "#f1ebe2", colors: ["#e0a3a8", "#f2c46d", "#7fb7a4", "#8fa6d6"] }]],
  },
  {
    slug: "crochet-teddy-bear", name: "Crochet Teddy Bear", cat: "crochet-toys", sku: "HL-CRO-103", featured: false, weight: 200,
    details: { Material: "Cotton yarn with soft fibre filling", Size: "Height 22 cm", Safety: "Embroidered eyes, safe for babies", Care: care.crochet },
    text: "Huggable hand-crocheted teddy with a little bow tie.",
    variants: [["Caramel", "CAR", 6], ["Cream", "CRM", 6]],
    img: [
      [art.teddy, { bg: "#dfe9ee", yarn: "#b98251", accent: "#c94f5e" }],
      [art.teddy, { bg: "#f0e3e6", yarn: "#efe2c8", accent: "#6f9fc9" }],
    ],
  },
  {
    slug: "crochet-market-tote", name: "Crochet Market Tote", cat: "crochet-bags", sku: "HL-CRO-104", featured: false, weight: 250,
    details: { Material: "Cotton macramé yarn", Size: "35 x 38 cm, handle drop 25 cm", Care: care.crochet },
    text: "Open-mesh crochet tote for groceries, the beach or everyday errands.",
    variants: [["Natural", "NAT", 8], ["Sage Green", "SAG", 8]],
    img: [
      [art.crochetTote, { bg: "#e7ece3", yarn: "#e8dcc3", handle: "#b98251" }],
      [art.crochetTote, { bg: "#f1ebe2", yarn: "#93ad8f", handle: "#5f7a5b" }],
    ],
  },
  {
    slug: "crochet-pompom-beanie", name: "Crochet Pompom Beanie", cat: "crochet-wearables", sku: "HL-CRO-105", featured: false, weight: 150,
    details: { Material: "Wool blend yarn", Care: "Hand wash in cold water. Dry flat." },
    text: "Warm, stretchy crochet beanie with a fluffy pompom.",
    variants: [["Kids (2-8 years)", "KID", 8], ["Adult (free size)", "ADT", 10]],
    img: [[art.beanie, { bg: "#dde6ee", yarn: "#c9485b", band: "#f3e8d8" }]],
  },

  // ---------------- Purses ----------------
  {
    slug: "embroidered-tote-handbag", name: "Embroidered Tote Handbag", cat: "handbags", sku: "HL-PUR-101", featured: true, weight: 450,
    details: { Material: "Vegan leather with embroidered fabric panel", Size: "34 x 28 x 12 cm", Closure: "Zip with inner pocket", Care: "Wipe with a damp cloth." },
    text: "Structured tote handbag with a hand-embroidered front panel and gold-tone fittings.",
    variants: [["Tan", "TAN", 6], ["Black", "BLK", 6]],
    img: [
      [art.handbag, { bg: "#f0e4d6", body: "#a8683e", trim: "#6b3d22", panel: { kind: "blockprint", base: "#f3e6cc", motif: "#b0213a", accent: "#1f5a3a" } }],
      [art.handbag, { bg: "#e6e3e0", body: "#2b2626", trim: "#111", panel: { kind: "paisley", base: "#2b2626", motif: "#d9b45a" } }],
    ],
  },
  {
    slug: "sequin-envelope-clutch", name: "Sequin Envelope Clutch", cat: "clutches", sku: "HL-PUR-102", featured: false, weight: 250,
    details: { Material: "Satin with sequin work", Size: "26 x 14 cm", Includes: "Detachable chain strap", Care: "Store in the dust bag provided." },
    text: "Sparkling envelope clutch for weddings and parties.",
    variants: [["Gold", "GLD", 8], ["Rose Pink", "PNK", 8]],
    img: [
      [art.clutch, { bg: "#2f2a28", body: { kind: "sequins", base: "#a5822e", motif: "#e2c26b" }, flap: { kind: "sequins", base: "#8f6f22", motif: "#d4b257" } }],
      [art.clutch, { bg: "#f3e2e5", body: { kind: "sequins", base: "#c27a8b", motif: "#eab3c0" }, flap: { kind: "sequins", base: "#a5606f", motif: "#de9fae" } }],
    ],
  },
  {
    slug: "zardozi-potli-bag", name: "Zardozi Potli Bag", cat: "potli-bags", sku: "HL-PUR-103", featured: false, weight: 200,
    details: { Material: "Raw silk with zardozi hand embroidery", Size: "20 x 22 cm", Closure: "Drawstring", Care: "Dry clean only." },
    text: "Festive drawstring potli bag with gold zardozi work and tassels.",
    variants: [],
    img: [[art.potli, { bg: "#f1dfd8", body: { kind: "buttis", base: "#8c1a2f", motif: "#d9b45a", size: 46 } }]],
  },
  {
    slug: "block-print-sling-bag", name: "Block Print Sling Bag", cat: "sling-bags", sku: "HL-PUR-104", featured: false, weight: 220,
    details: { Material: "Cotton canvas, hand block printed", Size: "22 x 17 cm, adjustable strap", Care: "Spot clean only." },
    text: "Compact sling bag in hand block-printed cotton, with a phone pocket inside.",
    variants: [],
    img: [[art.sling, { bg: "#e4ebe6", body: { kind: "blockprint", base: "#f2e8d5", motif: "#2c5a7a", accent: "#b0213a" }, strap: "#2c5a7a" }]],
  },

  // ---------------- Accessories ----------------
  {
    slug: "kashmiri-embroidered-stole", name: "Kashmiri Embroidered Stole", cat: "scarves-stoles", sku: "HL-ACC-101", featured: true, weight: 200,
    details: { Material: "Fine wool blend with aari embroidery", Size: "28 x 80 inches", Care: "Dry clean only." },
    text: "Soft woollen stole with paisley aari embroidery. Warm for winters, elegant over any outfit.",
    variants: [["Beige", "BEI", 8], ["Maroon", "MAR", 8]],
    img: [
      [art.stole, { bg: "#ece2d6", face: { kind: "paisley", base: "#d8c6a8", motif: "#8c1a2f" }, fringeCol: "#c4ae8a" }],
      [art.stole, { bg: "#efe0dc", face: { kind: "paisley", base: "#7d1428", motif: "#d9b45a" }, fringeCol: "#5e0e1e" }],
    ],
  },
  {
    slug: "printed-cotton-scarf", name: "Printed Cotton Scarf", cat: "scarves-stoles", sku: "HL-ACC-102", featured: false, weight: 120,
    details: { Material: "Cotton voile", Size: "20 x 70 inches", Care: care.cotton },
    text: "Breezy striped cotton scarf for everyday wear.",
    variants: [],
    img: [[art.stole, { bg: "#e3e9ee", face: { kind: "stripes", colors: ["#f3ead8", "#2c5a7a", "#f3ead8", "#c9485b"], width: 22 }, fringeCol: "#2c5a7a" }]],
  },
  {
    slug: "silk-scrunchies-set-of-3", name: "Silk Scrunchies Set of 3", cat: "hair-accessories", sku: "HL-ACC-103", featured: false, weight: 60,
    details: { Material: "Satin silk", Includes: "3 scrunchies", Care: "Hand wash gently." },
    text: "Gentle satin scrunchies that hold hair without creases or breakage.",
    variants: [],
    img: [[art.scrunchies, { bg: "#f3e6e3", colors: ["#c9485b", "#e8c15a", "#7fb7a4"] }]],
  },
  {
    slug: "rose-glow-face-serum", name: "Rose Glow Face Serum", cat: "cosmetics", sku: "HL-ACC-104", featured: true, weight: 120,
    details: { Volume: "30 ml", "Key ingredients": "Rose extract, niacinamide, hyaluronic acid", "Skin type": "All skin types", Use: "Apply 2-3 drops on clean skin, morning and night." },
    text: "Lightweight daily serum with rose extract for a soft, natural glow.",
    variants: [],
    img: [[art.serum, { bg: "#f6e3e0" }]],
  },
  {
    slug: "matte-liquid-lipstick", name: "Matte Liquid Lipstick", cat: "cosmetics", sku: "HL-ACC-105", featured: false, weight: 40,
    details: { Volume: "4 ml", Finish: "Transfer-proof matte", Care: "Close the cap tightly after use." },
    text: "Long-wear matte lipstick in everyday Indian shades.",
    variants: [["Brick Red", "BRK", 15], ["Nude Rose", "NUD", 15], ["Berry", "BER", 15]],
    img: [[art.lipsticks, { bg: "#f1e1dc", shades: ["#a33a2c", "#c98b7e", "#7a1f45"] }]],
  },
  {
    slug: "herbal-kajal", name: "Herbal Kajal", cat: "cosmetics", sku: "HL-ACC-106", featured: false, weight: 30,
    details: { Weight: "0.35 g", "Key ingredients": "Almond oil, camphor", Finish: "Smudge-proof, long-lasting" },
    text: "Deep black kajal enriched with almond oil. Glides on smoothly and stays all day.",
    variants: [],
    img: [[art.kajal, { bg: "#e9e2da" }]],
  },

  // ---------------- Home Furnishing ----------------
  {
    slug: "block-print-cotton-cushion-cover", name: "Block Print Cotton Cushion Cover", cat: "cushion-covers", sku: "HL-HOM-101", featured: true, weight: 200,
    details: { Material: "100% cotton, hand block printed", Closure: "Hidden zip", Includes: "Cover only (no filler)", Care: care.cotton },
    text: "Hand block-printed cotton cushion cover with neat piping.",
    variants: [["16 x 16 inch / Indigo", "16-IND", 12], ["16 x 16 inch / Mustard", "16-MUS", 12], ["18 x 18 inch / Indigo", "18-IND", 10], ["18 x 18 inch / Mustard", "18-MUS", 10]],
    img: [
      [art.cushion, { bg: "#e3e9ef", face: { kind: "blockprint", base: "#f3ead8", motif: "#24467a", accent: "#c9485b" }, piping: "#24467a" }],
      [art.cushion, { bg: "#f3ead6", face: { kind: "blockprint", base: "#d9a32c", motif: "#7d3a14", accent: "#f3ead8" }, piping: "#7d3a14" }],
    ],
  },
  {
    slug: "velvet-embroidered-cushion-cover", name: "Velvet Embroidered Cushion Cover", cat: "cushion-covers", sku: "HL-HOM-102", featured: false, weight: 250,
    details: { Material: "Velvet with zari embroidery", Size: "18 x 18 inch", Includes: "Cover only (no filler)", Care: "Dry clean recommended." },
    text: "Plush velvet cushion cover with gold zari motifs and corner tassels.",
    variants: [["Emerald", "EMR", 10], ["Wine", "WIN", 10]],
    img: [
      [art.cushion, { bg: "#dfeae3", face: { kind: "buttis", base: "#1f5a44", motif: "#d9b45a", size: 70 }, piping: "#d9b45a", tassels: true }],
      [art.cushion, { bg: "#efdfe2", face: { kind: "buttis", base: "#6b1631", motif: "#d9b45a", size: 70 }, piping: "#d9b45a", tassels: true }],
    ],
  },
  {
    slug: "jaipuri-razai-double", name: "Jaipuri Razai (Double)", cat: "blankets", sku: "HL-HOM-103", featured: false, weight: 1800,
    details: { Material: "Cotton fabric with soft cotton filling", Size: "90 x 100 inches (double bed)", Care: "Dry clean recommended." },
    text: "Light yet warm Jaipuri quilt, hand block printed and filled with soft cotton.",
    variants: [],
    img: [[art.blanket, { bg: "#f2e8dc", fringe: false, layers: [
      { kind: "blockprint", base: "#f3e2cf", motif: "#b0213a", accent: "#2c4a3a" },
      { kind: "blockprint", base: "#c9485b", motif: "#f3e2cf", accent: "#e8c15a" },
      { kind: "blockprint", base: "#2c4a7a", motif: "#f3e2cf", accent: "#e8c15a" },
    ] }]],
  },
  {
    slug: "handloom-cotton-throw", name: "Handloom Cotton Throw", cat: "blankets", sku: "HL-HOM-104", featured: false, weight: 800,
    details: { Material: "Handloom cotton", Size: "50 x 60 inches", Care: care.cotton },
    text: "Woven striped throw with tassel fringe for the sofa or a cool evening.",
    variants: [],
    img: [[art.blanket, { bg: "#e6ebe4", layers: [
      { kind: "stripes", colors: ["#f2e8d5", "#2c5a4a", "#f2e8d5", "#c98a1a"], width: 20 },
      { kind: "checks", base: "#e8dcc3", motif: "#a14a2a", size: 56 },
    ] }]],
  },
  {
    slug: "jaipuri-double-bedsheet-set", name: "Jaipuri Double Bedsheet Set", cat: "bedsheets", sku: "HL-HOM-105", featured: true, weight: 1200,
    details: { Material: "100% cotton, 180 thread count", Includes: "1 bedsheet + 2 pillow covers (17 x 27 inch)", Care: care.cotton },
    text: "Hand block-printed Jaipuri bedsheet with two matching pillow covers.",
    variants: [["Double (90 x 100 inch)", "DBL", 8], ["King (108 x 108 inch)", "KNG", 6]],
    img: [[art.bedsheet, { bg: "#eef0ea", sheet: { kind: "blockprint", base: "#f4ecdc", motif: "#2c6a5a", accent: "#c9485b" } }]],
  },
  {
    slug: "block-print-table-runner", name: "Block Print Table Runner", cat: "table-linen", sku: "HL-HOM-106", featured: false, weight: 300,
    details: { Material: "Cotton, hand block printed", Size: "13 x 72 inches", Care: care.cotton },
    text: "Hand block-printed cotton table runner with tassel ends.",
    variants: [],
    img: [[art.runner, { bg: "#efe7dc", face: { kind: "blockprint", base: "#f3ead8", motif: "#b0213a", accent: "#2c4a3a", size: 64 }, edge: "#b0213a" }]],
  },
];
