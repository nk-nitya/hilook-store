export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  /** Set when this is a sub-category. Missing until migration 0002 is run. */
  parent_id?: string | null;
  /** GST details. Missing until migration 0008 is run. */
  hsn_code?: string | null;
  gst_rate?: number | null;
};

export type CategoryNode = Category & { children: Category[] };

export type WishlistItem = {
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  pricePaise: number;
};

export type ProductImage = {
  id: string;
  product_id: string;
  url: string;
  alt: string | null;
  sort_order: number;
};

export type ProductVariant = {
  id: string;
  product_id: string;
  name: string;
  sku: string | null;
  price_paise: number | null;
  stock: number;
  sort_order: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category_id: string | null;
  sku: string | null;
  price_paise: number;
  mrp_paise: number | null;
  stock: number;
  weight_grams: number;
  is_active: boolean;
  is_featured: boolean;
  /** Legal details. Missing until migration 0006 is run. */
  country_of_origin?: string | null;
  manufacturer?: string | null;
  importer?: string | null;
  net_quantity?: string | null;
  best_before?: string | null;
  /** Only when they differ from the category (migration 0008). */
  hsn_code?: string | null;
  gst_rate?: number | null;
  created_at: string;
  updated_at: string;
};

export type ProductWithImages = Product & {
  product_images: ProductImage[];
};

export type ProductFull = ProductWithImages & {
  product_variants: ProductVariant[];
  categories: Pick<Category, "slug" | "name"> | null;
};

export type Order = {
  id: string;
  order_number: string;
  user_id: string | null;
  email: string | null;
  phone: string;
  status: string;
  payment_method: "razorpay" | "cod";
  subtotal_paise: number;
  shipping_paise: number;
  cod_fee_paise: number;
  total_paise: number;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  shipping_name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  shiprocket_order_id: string | null;
  shiprocket_shipment_id: string | null;
  awb_code: string | null;
  courier_name: string | null;
  admin_note: string | null;
  /** When the items left the shop's stock. Empty if they never did, or went back (migration 0007). */
  stock_taken_at?: string | null;
  source?: "website" | "whatsapp";
  whatsapp_wa_id?: string | null;
  razorpay_payment_link_id?: string | null;
  razorpay_payment_link_url?: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  name: string;
  variant_name: string | null;
  sku: string | null;
  unit_price_paise: number;
  quantity: number;
  weight_grams: number;
};

export type CartLine = {
  productId: string;
  variantId: string | null;
  quantity: number;
  // Display copies only. The server always re-checks price and stock.
  name: string;
  variantName: string | null;
  slug: string;
  image: string | null;
  pricePaise: number;
};
