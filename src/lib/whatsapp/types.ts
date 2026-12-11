// Shared shapes for the WhatsApp bot. No server-only imports here, so the
// bot logic can be unit tested.

export type ReplyButton = { id: string; title: string };
export type ListRow = { id: string; title: string; description?: string };

/** A message the bot wants to send. lib/whatsapp/api.ts turns it into Meta's format. */
export type OutMessage =
  | { kind: "text"; text: string }
  | { kind: "buttons"; body: string; buttons: ReplyButton[]; imageUrl?: string | null; footer?: string }
  | { kind: "list"; body: string; button: string; rows: ListRow[]; footer?: string }
  | { kind: "link"; body: string; label: string; url: string };

/** One message from a customer, already simplified from Meta's webhook. */
export type Inbound = {
  waId: string;
  profileName: string | null;
  messageId: string;
  /** Typed text, a caption, or the title of the tapped button/list row. */
  text: string;
  /** The id of the tapped button or list row, if any. */
  replyId: string | null;
  kind: string;
};

export type Address = {
  name: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  email: string | null;
};

export type BotState = {
  step?: string;
  productId?: string;
  variantId?: string | null;
  quantity?: number;
  address?: Partial<Address>;
};

export type Contact = {
  waId: string;
  profileName: string | null;
  state: BotState;
  humanMode: boolean;
  needsReply: boolean;
  savedAddress: Address | null;
};

export type BotVariant = { id: string; name: string; sku: string | null; pricePaise: number; stock: number };

export type BotProduct = {
  id: string;
  slug: string;
  name: string;
  sku: string | null;
  pricePaise: number;
  mrpPaise: number | null;
  stock: number;
  imageUrl: string | null;
  variants: BotVariant[];
};

export type BotQuote = {
  ok: boolean;
  problem?: string;
  itemName: string;
  subtotalPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  totalPaise: number;
};

export type OrderLookup = {
  orderNumber: string;
  status: string;
  totalPaise: number;
  courierName: string | null;
  awbCode: string | null;
  paymentUrl: string | null;
  createdAt: string;
};

export type PlaceOrderResult =
  | { ok: true; orderNumber: string; totalPaise: number; paymentUrl: string | null }
  | { ok: false; message: string };

/** Everything the bot needs from the database and payment provider. */
export type BotStore = {
  siteUrl: string;
  storeName: string;
  supportHours: string;
  codEnabled: boolean;
  /** Top-level categories, or the sub-categories of `parentSlug`. */
  listCategories(parentSlug?: string): Promise<{ slug: string; name: string }[]>;
  /** Active products in a category and all of its sub-categories. */
  listProducts(categorySlug: string): Promise<BotProduct[]>;
  getProduct(id: string): Promise<BotProduct | null>;
  findByCode(code: string): Promise<{ product: BotProduct; variantId: string | null } | null>;
  quote(input: { productId: string; variantId: string | null; quantity: number; pincode: string; method: "razorpay" | "cod" }): Promise<BotQuote>;
  placeOrder(input: {
    waId: string;
    productId: string;
    variantId: string | null;
    quantity: number;
    address: Address;
    method: "razorpay" | "cod";
  }): Promise<PlaceOrderResult>;
  findOrder(orderNumber: string, waId: string): Promise<OrderLookup | null>;
  createTicket(input: { waId: string; name: string | null; message: string; orderNumber: string | null }): Promise<{ ticketNumber: string }>;
};
