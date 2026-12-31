/**
 * Parcel sizes in cm, by packed weight. Couriers charge for the real weight
 * or the size (length x breadth x height / 5000, in kg), whichever is higher,
 * so these should match the packets you really use.
 */
const PARCELS = [
  { upToGrams: 250, length: 15, breadth: 10, height: 5 }, // earrings, one necklace
  { upToGrams: 500, length: 20, breadth: 15, height: 5 }, // a few pieces of jewellery
  { upToGrams: 1000, length: 30, breadth: 25, height: 5 }, // one folded saree
  { upToGrams: 2000, length: 35, breadth: 25, height: 10 }, // two sarees
];

const CM3_PER_KG = 5000;

export type Parcel = { length: number; breadth: number; height: number };

export function parcelFor(weightGrams: number): Parcel {
  const fit = PARCELS.find((p) => weightGrams <= p.upToGrams);
  if (fit) return { length: fit.length, breadth: fit.breadth, height: fit.height };
  // Heavier orders: one bigger box that grows with the weight.
  return { length: 40, breadth: 30, height: Math.ceil(((weightGrams / 1000) * CM3_PER_KG) / (40 * 30)) };
}

/** The weight a courier charges for: the real weight or the parcel's size, whichever is higher. */
export function chargeableGrams(weightGrams: number): number {
  const { length, breadth, height } = parcelFor(weightGrams);
  return Math.max(weightGrams, Math.ceil(((length * breadth * height) / CM3_PER_KG) * 1000));
}
