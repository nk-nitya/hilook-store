// Hand-picked pictures for the category tiles, menus and page headers.
// A picture is only used while its product is in the shop; otherwise the
// newest product photo of the category takes over. A picture you upload in
// Admin > Categories always wins. "position" says which part to keep when a
// space is wider or taller than the photo.

type Pick = { url: string; position?: string };

const photo = (slug: string, n: number) => `/products/${slug}/${n}.webp`;

export const CATEGORY_PICKS: Record<string, Pick> = {
  sarees: { url: photo("black-rose-pink-saree", 3), position: "50% 42%" },
  "fashion-jewellery": { url: photo("red-white-floral-necklace-set", 1), position: "50% 60%" },
  "necklace-sets": { url: photo("red-black-white-layered-necklace", 1), position: "42% 60%" },
  earrings: { url: photo("multicolour-mosaic-teardrop-earrings", 1), position: "50% 40%" },
};

/** The part of a hand-picked photo to keep in view (undefined = the middle). */
export function photoPosition(url: string | null | undefined): string | undefined {
  return Object.values(CATEGORY_PICKS).find((p) => p.url === url)?.position;
}
