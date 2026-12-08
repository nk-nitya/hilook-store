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
  address: addressSchema,
  paymentMethod: paymentMethodSchema,
});

export const verifyPaymentSchema = z.object({
  orderId: z.uuid(),
  razorpay_order_id: z.string().min(5).max(64),
  razorpay_payment_id: z.string().min(5).max(64),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
});

export const emailSchema = z.email("Enter a valid email address").trim().toLowerCase().max(200);
export const otpSchema = z.string().trim().regex(/^[0-9]{6,10}$/, "Enter the code from your email");

const optionalPaise = z
  .union([z.literal(""), z.coerce.number().positive().max(10_000_000)])
  .transform((v) => (v === "" ? null : Math.round(v * 100)));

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
