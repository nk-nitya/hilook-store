import "server-only";
import { env } from "@/lib/env";
import { buildQuote, COD_LIMIT_MESSAGE, confirmCodOrder, insertOrder, tooManyOpenCodOrders } from "@/lib/orders";
import { createPaymentLink } from "@/lib/razorpay";
import { createAdminClient } from "@/lib/supabase/server";
import type { Address, BotProduct, BotStore, Contact } from "./types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PRODUCT_FIELDS =
  "id, slug, name, sku, price_paise, mrp_paise, stock, is_active, product_images(url, sort_order), product_variants(id, name, sku, price_paise, stock, sort_order)";

type ProductRow = {
  id: string; slug: string; name: string; sku: string | null; price_paise: number; mrp_paise: number | null;
  stock: number; is_active: boolean;
  product_images: { url: string; sort_order: number }[] | null;
  product_variants: { id: string; name: string; sku: string | null; price_paise: number | null; stock: number; sort_order: number }[] | null;
};

function toBotProduct(p: ProductRow): BotProduct {
  const images = [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const image = images[0]?.url ?? null;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    sku: p.sku,
    pricePaise: p.price_paise,
    mrpPaise: p.mrp_paise,
    stock: p.stock,
    // WhatsApp needs a full https link to show a photo.
    imageUrl: image && /^https:\/\//.test(image) ? image : image?.startsWith("/") ? `${env.siteUrl()}${image}` : null,
    variants: [...(p.product_variants ?? [])]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((v) => ({ id: v.id, name: v.name, sku: v.sku, pricePaise: v.price_paise ?? p.price_paise, stock: v.stock })),
  };
}

/** 919876543210 -> 9876543210 for Indian numbers; other numbers stay as they are. */
export function localPhone(waId: string): string {
  return /^91[6-9][0-9]{9}$/.test(waId) ? waId.slice(2) : waId;
}

function escapeLike(s: string) {
  return s.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export function createBotStore(): BotStore {
  const db = createAdminClient();

  type CategoryRow = { id: string; slug: string; name: string; parent_id: string | null };
  let categoriesCache: CategoryRow[] | null = null;
  async function allCategories(): Promise<CategoryRow[]> {
    if (!categoriesCache) {
      // select("*") so this also works before the sub-category update (no parent_id yet).
      const { data } = await db.from("categories").select("*").order("sort_order").order("name");
      categoriesCache = ((data ?? []) as CategoryRow[]).map((c) => ({ id: c.id, slug: c.slug, name: c.name, parent_id: c.parent_id ?? null }));
    }
    return categoriesCache;
  }

  async function getProduct(id: string): Promise<BotProduct | null> {
    if (!UUID.test(id)) return null;
    const { data } = await db.from("products").select(PRODUCT_FIELDS).eq("id", id).eq("is_active", true).maybeSingle<ProductRow>();
    return data ? toBotProduct(data) : null;
  }

  return {
    siteUrl: env.siteUrl(),
    storeName: env.storeName(),
    supportHours: env.whatsappSupportHours(),
    codEnabled: env.codEnabled(),

    async listCategories(parentSlug) {
      const all = await allCategories();
      if (!parentSlug) {
        const ids = new Set(all.map((c) => c.id));
        return all.filter((c) => !c.parent_id || !ids.has(c.parent_id));
      }
      const parent = all.find((c) => c.slug === parentSlug);
      return parent ? all.filter((c) => c.parent_id === parent.id) : [];
    },

    async listProducts(slug) {
      const all = await allCategories();
      const root = all.find((c) => c.slug === slug);
      if (!root) return [];
      // The category and everything below it.
      const ids = [root.id];
      for (let i = 0; i < ids.length; i++) for (const c of all) if (c.parent_id === ids[i] && !ids.includes(c.id)) ids.push(c.id);
      const { data } = await db
        .from("products")
        .select(PRODUCT_FIELDS)
        .in("category_id", ids)
        .eq("is_active", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(11);
      return ((data ?? []) as ProductRow[]).map(toBotProduct);
    },

    getProduct,

    async findByCode(code) {
      const clean = code.trim().slice(0, 64);
      if (!clean) return null;
      const { data: product } = await db
        .from("products")
        .select(PRODUCT_FIELDS)
        .ilike("sku", escapeLike(clean))
        .eq("is_active", true)
        .limit(1)
        .maybeSingle<ProductRow>();
      if (product) return { product: toBotProduct(product), variantId: null };
      const { data: variant } = await db
        .from("product_variants")
        .select("id, product_id")
        .ilike("sku", escapeLike(clean))
        .limit(1)
        .maybeSingle();
      if (!variant) return null;
      const p = await getProduct(variant.product_id);
      return p ? { product: p, variantId: variant.id } : null;
    },

    async quote({ productId, variantId, quantity, pincode, method }) {
      const q = await buildQuote([{ productId, variantId, quantity }], pincode, method);
      const line = q.lines[0];
      const base = {
        itemName: line ? (line.variantName ? `${line.name} (${line.variantName})` : line.name) : "",
        subtotalPaise: q.subtotalPaise,
        shippingPaise: q.shippingPaise,
        codFeePaise: q.codFeePaise,
        totalPaise: q.totalPaise,
      };
      if (q.problems.length > 0 || !line) return { ok: false, problem: q.problems.join(" ") || "Sorry, this item is not available.", ...base };
      if (!q.serviceable) return { ok: false, problem: `Sorry, we can't deliver to pincode ${pincode} yet.`, ...base };
      return { ok: true, ...base };
    },

    async placeOrder({ waId, productId, variantId, quantity, address, method }) {
      if (!env.shopOpen()) return { ok: false, message: "We are opening soon, so we can't take orders yet. Please check back in a few days." };
      if (method === "cod" && !env.codEnabled()) return { ok: false, message: "Cash on delivery is not available." };
      if (method === "cod" && (await tooManyOpenCodOrders({ waId }))) return { ok: false, message: COD_LIMIT_MESSAGE };
      const q = await buildQuote([{ productId, variantId, quantity }], address.pincode, method);
      if (q.problems.length > 0 || q.lines.length === 0) return { ok: false, message: q.problems.join(" ") || "Sorry, this item is not available." };
      if (!q.serviceable) return { ok: false, message: `Sorry, we can't deliver to pincode ${address.pincode} yet.` };

      const order = await insertOrder({
        quote: q,
        paymentMethod: method,
        userId: null,
        email: address.email,
        phone: localPhone(waId),
        address: { shippingName: address.name, addressLine1: address.line1, city: address.city, state: address.state, pincode: address.pincode },
        source: "whatsapp",
        whatsappWaId: waId,
        termsAccepted: true,
      });
      if (!order) return { ok: false, message: "Sorry, we couldn't create your order. Please try again in a few minutes." };

      if (method === "cod") {
        if (!(await confirmCodOrder(order.id))) return { ok: false, message: "Sorry, this item just went out of stock." };
        return { ok: true, orderNumber: order.order_number, totalPaise: q.totalPaise, paymentUrl: null };
      }

      try {
        const link = await createPaymentLink({
          amountPaise: q.totalPaise,
          referenceId: order.order_number,
          description: `${env.storeName()} order ${order.order_number}`,
          customer: { name: address.name, contact: `+${waId}`, email: address.email },
          notes: { order_id: order.id, order_number: order.order_number, source: "whatsapp" },
        });
        await db
          .from("orders")
          .update({ razorpay_payment_link_id: link.id, razorpay_payment_link_url: link.short_url })
          .eq("id", order.id);
        return { ok: true, orderNumber: order.order_number, totalPaise: q.totalPaise, paymentUrl: link.short_url };
      } catch (e) {
        console.error("payment link failed", e);
        await db.from("orders").update({ status: "payment_failed", admin_note: "Could not create Razorpay payment link" }).eq("id", order.id);
        return { ok: false, message: "Sorry, we couldn't create the payment link. Please try again, or choose Talk to our team." };
      }
    },

    async findOrder(orderNumber, waId) {
      const { data } = await db
        .from("orders")
        .select("order_number, status, total_paise, courier_name, awb_code, phone, whatsapp_wa_id, razorpay_payment_link_url, created_at")
        .eq("order_number", orderNumber)
        .maybeSingle();
      if (!data) return null;
      // Only show an order to the number that placed it.
      const last10 = (s: string | null) => (s ?? "").replace(/\D/g, "").slice(-10);
      if (data.whatsapp_wa_id !== waId && last10(data.phone) !== last10(waId)) return null;
      return {
        orderNumber: data.order_number,
        status: data.status,
        totalPaise: data.total_paise,
        courierName: data.courier_name,
        awbCode: data.awb_code,
        paymentUrl: data.razorpay_payment_link_url ?? null,
        createdAt: data.created_at,
      };
    },

    async createTicket({ waId, name, message, orderNumber }) {
      const { data, error } = await db
        .from("support_tickets")
        .insert({ wa_id: waId, customer_name: name, phone: localPhone(waId), message, order_number: orderNumber })
        .select("ticket_number")
        .single();
      if (error || !data) throw new Error(`ticket insert failed: ${error?.message}`);
      return { ticketNumber: data.ticket_number };
    },
  };
}

type ContactRow = {
  wa_id: string;
  profile_name: string | null;
  bot_state: Contact["state"] | null;
  human_mode: boolean;
  needs_reply: boolean;
  saved_address: Address | null;
};

/** Loads (or creates) the customer's WhatsApp contact row. */
export async function loadContact(waId: string, profileName: string | null): Promise<Contact> {
  const db = createAdminClient();
  const { data } = await db
    .from("whatsapp_contacts")
    .upsert({ wa_id: waId }, { onConflict: "wa_id", ignoreDuplicates: true })
    .select("*")
    .maybeSingle<ContactRow>();
  const row = data ?? (await db.from("whatsapp_contacts").select("*").eq("wa_id", waId).single<ContactRow>()).data;
  return {
    waId,
    profileName: profileName ?? row?.profile_name ?? null,
    state: row?.bot_state ?? {},
    humanMode: row?.human_mode ?? false,
    needsReply: row?.needs_reply ?? false,
    savedAddress: row?.saved_address ?? null,
  };
}

export async function saveContact(contact: Contact): Promise<void> {
  const db = createAdminClient();
  await db
    .from("whatsapp_contacts")
    .update({
      profile_name: contact.profileName,
      bot_state: contact.state,
      human_mode: contact.humanMode,
      needs_reply: contact.needsReply,
      saved_address: contact.savedAddress,
    })
    .eq("wa_id", contact.waId);
}

/**
 * Stores one message for the admin inbox. For customer messages it returns
 * false if Meta already delivered this message before (webhooks can repeat).
 */
export async function logMessage(input: {
  waId: string;
  direction: "in" | "out";
  sentBy: "customer" | "bot" | "admin";
  waMessageId: string | null;
  kind: string;
  body: string;
  status?: string | null;
  error?: string | null;
}): Promise<boolean> {
  const db = createAdminClient();
  const { error } = await db.from("whatsapp_messages").insert({
    wa_id: input.waId,
    direction: input.direction,
    sent_by: input.sentBy,
    wa_message_id: input.waMessageId,
    kind: input.kind,
    body: input.body.slice(0, 4000),
    status: input.status ?? null,
    error: input.error ?? null,
  });
  if (error?.code === "23505") return false;
  if (error) throw new Error(`whatsapp message insert failed: ${error.message}`);
  const now = new Date().toISOString();
  await db
    .from("whatsapp_contacts")
    .update({
      last_message_at: now,
      last_message_preview: input.body.slice(0, 120),
      ...(input.direction === "in" ? { last_inbound_at: now } : {}),
    })
    .eq("wa_id", input.waId);
  return true;
}
