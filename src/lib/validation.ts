import { z } from "zod";

export const pincodeSchema = z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit pincode");

export const cartItemSchema = z.object({
  productId: z.uuid(),
  variantId: z.uuid().nullable(),
  quantity: z.number().int().min(1).max(20),
});

export const cartSchema = z.array(cartItemSchema).min(1, "Your cart is empty").max(50);

export const addressSchema = z.object({
  shippingName: z.string().trim().min(2, "Enter your full name").max(100),
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/, "Enter a 10-digit mobile number"),
  addressLine1: z.string().trim().min(5, "Enter your address").max(200),
  addressLine2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.string().trim().min(2, "Choose your state").max(80),
  pincode: pincodeSchema,
});

export const paymentMethodSchema = z.enum(["razorpay", "cod"]);

export const quoteRequestSchema = z.object({
  items: cartSchema,
  pincode: pincodeSchema,
  paymentMethod: paymentMethodSchema,
});

export const createOrderSchema = z.object({
  items: cartSchema,
  /** Only used when the customer logged in with a mobile number and has no login email. */
  contactEmail: z.union([z.literal(""), z.email("Enter a valid email address").trim().toLowerCase().max(200)]).optional(),
  address: addressSchema,
  paymentMethod: paymentMethodSchema,
  /** The tick box at checkout. It starts empty and must be ticked by the shopper. */
  acceptTerms: z.literal(true, "Please tick the box to agree to the terms and privacy policy."),
});

export const COMPLAINT_TOPICS = {
  order: "My order or delivery",
  damaged: "Damaged, faulty or wrong item",
  refund: "Refund or cancellation",
  privacy: "My personal data (see, correct or delete it)",
  security: "Report a security problem",
  other: "Something else",
} as const;

export const complaintSchema = z.object({
  topic: z.enum(Object.keys(COMPLAINT_TOPICS) as [keyof typeof COMPLAINT_TOPICS], "Please choose what this is about."),
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.email("Enter a valid email address").trim().toLowerCase().max(200),
  phone: z.string().trim().max(20).regex(/^[+\d\s-]*$/, "Enter a valid phone number").default(""),
  orderNumber: z.string().trim().toUpperCase().regex(/^(#?HL\d{3,12})?$/, "Order numbers look like HL1001").transform((v) => v.replace("#", "")).default(""),
  message: z.string().trim().min(10, "Please tell us a little more (at least 10 characters)").max(4000),
});

export const verifyPaymentSchema = z.object({
  orderId: z.uuid(),
  razorpay_order_id: z.string().min(5).max(64),
  razorpay_payment_id: z.string().min(5).max(64),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
});

export const emailSchema = z.email("Enter a valid email address").trim().toLowerCase().max(200);
export const otpSchema = z.string().trim().regex(/^[0-9]{6,10}$/, "Enter the full code we sent you");

/** Indian mobile number. Accepts "98765 43210", "+91 98765-43210" or "098765..." and keeps the 10 digits. */
export const mobileSchema = z
  .string()
  .transform((v) => v.replace(/\D/g, "").replace(/^(?:91|0)(?=[6-9][0-9]{9}$)/, ""))
  .pipe(z.string().regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit mobile number"));

export const USERNAME_HINT = "3 to 20 characters: letters, numbers, dot or underscore";
/** Same rule as the database check in migration 0005. */
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9._]{1,18}[a-z0-9]$/, `Usernames are ${USERNAME_HINT.toLowerCase()}, and start and end with a letter or number`);

export const profileFormSchema = z.object({
  username: usernameSchema,
  fullName: z.string().trim().max(100).default(""),
  phone: z.union([z.literal(""), mobileSchema]).default(""),
  contactEmail: z.union([z.literal(""), emailSchema]).default(""),
});

const optionalPaise = z
  .union([z.literal(""), z.coerce.number().positive().max(10_000_000)])
  .transform((v) => (v === "" ? null : Math.round(v * 100)));

const legalText = z.string().trim().max(300).default("").transform((v) => v || null);

/** HSN code: 4, 6 or 8 digits. Empty means "not known yet". */
export const hsnSchema = z
  .string()
  .trim()
  .regex(/^(\d{4}|\d{6}|\d{8})?$/, "HSN code must have 4, 6 or 8 digits")
  .transform((v) => v || null);
export const gstRateSchema = z
  .union([z.literal(""), z.coerce.number().min(0).max(40, "GST rate must be between 0 and 40")])
  .transform((v) => (v === "" ? null : v));

export const productFormSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(200),
    slug: z.string().trim().max(80).optional().default(""),
    description: z.string().trim().max(5000).default(""),
    categoryId: z.union([z.literal(""), z.uuid()]).transform((v) => (v === "" ? null : v)),
    sku: z.string().trim().max(64).transform((v) => (v === "" ? null : v)),
    price: z.coerce.number().min(1, "Price must be at least ₹1").max(10_000_000),
    mrp: optionalPaise,
    stock: z.coerce.number().int().min(0).max(1_000_000),
    weightGrams: z.coerce.number().int().min(1).max(100_000),
    isActive: z.boolean(),
    isFeatured: z.boolean(),
    countryOfOrigin: legalText,
    manufacturer: legalText,
    importer: legalText,
    netQuantity: legalText,
    bestBefore: legalText,
    hsnCode: hsnSchema.default(null),
    gstRate: gstRateSchema.default(null),
    images: z.array(z.object({ url: z.string().trim().min(1).max(1000), alt: z.string().max(200).nullable() })).max(12),
    variants: z
      .array(
        z.object({
          id: z.union([z.literal(""), z.uuid()]).optional(),
          name: z.string().trim().min(1).max(100),
          sku: z.string().trim().max(64).optional().default(""),
          price: z.union([z.literal(""), z.coerce.number().min(1).max(10_000_000)]).optional().default(""),
          stock: z.coerce.number().int().min(0).max(1_000_000),
        }),
      )
      .max(50),
  })
  .refine((v) => v.mrp === null || v.mrp >= Math.round(v.price * 100), {
    message: "MRP must be equal to or more than the price",
    path: ["mrp"],
  });

export type ProductFormInput = z.input<typeof productFormSchema>;
