// The WhatsApp bot's conversation logic. It reads one customer message,
// updates the customer's place in the menu (contact.state) and returns the
// replies to send. It never talks to Meta or the database directly: all of
// that goes through the BotStore, which keeps this file easy to test.

import { formatINR, ORDER_STATUS_LABELS } from "@/lib/format";
import { INDIAN_STATES } from "@/lib/states";
import type { Address, BotProduct, BotStore, Contact, Inbound, OutMessage } from "./types";

const RESET_WORDS = new Set([
  "hi", "hii", "hiii", "hello", "hey", "helo", "menu", "start", "home", "0", "cancel", "stop", "restart",
  "namaste", "namaskar", "main menu",
]);
const MAX_QTY = 10;

function text(t: string): OutMessage {
  return { kind: "text", text: t };
}

function menuButton(extra?: { id: string; title: string }[]): { id: string; title: string }[] {
  return [...(extra ?? []), { id: "menu:main", title: "Main menu" }];
}

function mainMenu(contact: Contact, store: BotStore, intro?: string): OutMessage {
  const first = contact.profileName?.split(" ")[0];
  const greeting = intro ?? `Hi${first ? ` ${first}` : ""}! Welcome to *${store.storeName}*. How can we help you today?`;
  return {
    kind: "list",
    body: `${greeting}\n\nShop online any time: ${store.siteUrl}`,
    button: "Choose an option",
    rows: [
      { id: "menu:shop", title: "Shop by category", description: "Browse sarees, jewellery, crochet and more" },
      { id: "menu:order", title: "Order with a code", description: "Use the product code shown on our website" },
      { id: "menu:track", title: "Track my order", description: "Check the status of an order" },
      { id: "menu:ticket", title: "Ask a question", description: "Get a ticket number; we reply here" },
      { id: "menu:human", title: "Talk to our team", description: `We reply ${store.supportHours}` },
    ],
  };
}

function priceLine(p: { pricePaise: number; mrpPaise?: number | null }) {
  return p.mrpPaise && p.mrpPaise > p.pricePaise
    ? `${formatINR(p.pricePaise)} (MRP ~${formatINR(p.mrpPaise)}~)`
    : formatINR(p.pricePaise);
}

function inStock(p: BotProduct): boolean {
  return p.variants.length > 0 ? p.variants.some((v) => v.stock > 0) : p.stock > 0;
}

function productCard(p: BotProduct, store: BotStore): OutMessage {
  const lines = [`*${p.name}*`, priceLine(p)];
  if (p.sku) lines.push(`Code: ${p.sku}`);
  if (p.variants.length > 0) lines.push(`Options: ${p.variants.map((v) => v.name).join(", ")}`);
  lines.push(inStock(p) ? "In stock" : "Out of stock right now");
  lines.push(`Details and photos: ${store.siteUrl}/product/${p.slug}`);
  const buttons = inStock(p)
    ? [{ id: `buy:${p.id}`, title: "Order this" }, { id: "menu:shop", title: "More products" }, { id: "menu:main", title: "Main menu" }]
    : [{ id: "menu:shop", title: "More products" }, { id: "menu:main", title: "Main menu" }];
  return { kind: "buttons", body: lines.join("\n"), buttons, imageUrl: p.imageUrl };
}

function resetState(contact: Contact) {
  contact.state = {};
}

function formatAddress(a: Partial<Address>): string {
  return `${a.name}\n${a.line1}, ${a.city}, ${a.state} - ${a.pincode}${a.email ? `\n${a.email}` : ""}`;
}

function matchState(input: string): string | null {
  const q = input.trim().toLowerCase().replace(/\s+/g, " ");
  if (!q) return null;
  const exact = INDIAN_STATES.find((s) => s.toLowerCase() === q);
  if (exact) return exact;
  const aliases: Record<string, string> = {
    "new delhi": "Delhi", ncr: "Delhi", "delhi ncr": "Delhi", up: "Uttar Pradesh", mp: "Madhya Pradesh",
    tn: "Tamil Nadu", ap: "Andhra Pradesh", wb: "West Bengal", hp: "Himachal Pradesh", uk: "Uttarakhand",
    "j&k": "Jammu and Kashmir", jk: "Jammu and Kashmir", orissa: "Odisha", pondicherry: "Puducherry",
    bengal: "West Bengal", uttaranchal: "Uttarakhand",
  };
  if (aliases[q]) return aliases[q];
  const starts = INDIAN_STATES.filter((s) => s.toLowerCase().startsWith(q));
  return starts.length === 1 ? starts[0] : null;
}

async function startBuy(contact: Contact, store: BotStore, product: BotProduct, variantId: string | null): Promise<OutMessage[]> {
  contact.state = { step: "order_variant", productId: product.id, variantId: null };
  if (product.variants.length > 0 && !variantId) {
    const available = product.variants.filter((v) => v.stock > 0).slice(0, 10);
    if (available.length === 0) {
      resetState(contact);
      return [text(`Sorry, *${product.name}* is out of stock right now.`), mainMenu(contact, store, "Anything else we can help with?")];
    }
    return [{
      kind: "list",
      body: `Which option of *${product.name}* would you like?`,
      button: "Choose option",
      rows: available.map((v) => ({
        id: `var:${v.id}`,
        title: v.name,
        description: `${formatINR(v.pricePaise)}${v.sku ? ` · Code ${v.sku}` : ""}`,
      })),
    }];
  }
  const stock = variantId ? product.variants.find((v) => v.id === variantId)?.stock ?? 0 : product.stock;
  if (stock <= 0) {
    resetState(contact);
    return [text(`Sorry, *${product.name}* is out of stock right now.`), mainMenu(contact, store, "Anything else we can help with?")];
  }
  contact.state.variantId = variantId;
  return askQuantity(contact);
}

function askQuantity(contact: Contact): OutMessage[] {
  contact.state.step = "order_qty";
  return [{
    kind: "buttons",
    body: `How many would you like? Tap a number or type one (up to ${MAX_QTY}).`,
    buttons: [{ id: "qty:1", title: "1" }, { id: "qty:2", title: "2" }, { id: "qty:3", title: "3" }],
  }];
}

function askAddress(contact: Contact): OutMessage[] {
  if (contact.savedAddress) {
    contact.state.step = "addr_choice";
    return [{
      kind: "buttons",
      body: `Deliver to this address?\n\n${formatAddress(contact.savedAddress)}`,
      buttons: [{ id: "addr:saved", title: "Yes, use this" }, { id: "addr:new", title: "New address" }],
    }];
  }
  contact.state.address = {};
  contact.state.step = "addr_name";
  return [text("Great! Let's get your delivery details.\n\nPlease send the *full name* of the person receiving the order.")];
}

async function showConfirm(contact: Contact, store: BotStore): Promise<OutMessage[]> {
  const s = contact.state;
  const a = s.address as Address;
  const base = { productId: s.productId!, variantId: s.variantId ?? null, quantity: s.quantity ?? 1, pincode: a.pincode };
  const online = await store.quote({ ...base, method: "razorpay" });
  if (!online.ok) {
    resetState(contact);
    return [text(online.problem ?? "Sorry, we could not prepare this order."), mainMenu(contact, store, "Anything else we can help with?")];
  }
  const cod = store.codEnabled ? await store.quote({ ...base, method: "cod" }) : null;
  s.step = "confirm";
  const lines = [
    "*Order summary*",
    `${online.itemName} × ${s.quantity}`,
    `Items: ${formatINR(online.subtotalPaise)}`,
    `Delivery: ${online.shippingPaise === 0 ? "Free" : formatINR(online.shippingPaise)}`,
    `*Total if you pay online: ${formatINR(online.totalPaise)}*`,
  ];
  if (cod?.ok) lines.push(`Total with cash on delivery: ${formatINR(cod.totalPaise)} (includes ${formatINR(cod.codFeePaise)} COD fee)`);
  lines.push("", "*Deliver to*", formatAddress(a));
  lines.push("", `By ordering you confirm you are 18 or older and agree to our terms: ${store.siteUrl}/policies/terms`);
  const buttons = [{ id: "pay:razorpay", title: "Pay online" }];
  if (cod?.ok) buttons.push({ id: "pay:cod", title: "Cash on delivery" });
  buttons.push({ id: "cancel", title: "Cancel" });
  return [{ kind: "buttons", body: lines.join("\n"), buttons }];
}

async function placeOrder(contact: Contact, store: BotStore, method: "razorpay" | "cod"): Promise<OutMessage[]> {
  const s = contact.state;
  const address = s.address as Address;
  const res = await store.placeOrder({
    waId: contact.waId,
    productId: s.productId!,
    variantId: s.variantId ?? null,
    quantity: s.quantity ?? 1,
    address,
    method,
  });
  resetState(contact);
  if (!res.ok) return [text(res.message), mainMenu(contact, store, "Anything else we can help with?")];
  contact.savedAddress = address;
  if (method === "cod" || !res.paymentUrl) {
    return [
      text(`✅ Order *${res.orderNumber}* is confirmed! Please pay *${formatINR(res.totalPaise)}* in cash when it arrives.\n\nWe'll message you here when it ships. To check on it later, choose "Track my order" and send ${res.orderNumber}.`),
    ];
  }
  return [{
    kind: "link",
    body: `Order *${res.orderNumber}* is ready. Please pay *${formatINR(res.totalPaise)}* securely with Razorpay (UPI, cards or netbanking) to confirm it.\n\nThe link works for 24 hours. We'll message you here once the payment is received.`,
    label: "Pay now",
    url: res.paymentUrl,
  }];
}

async function trackOrder(contact: Contact, store: BotStore, raw: string): Promise<OutMessage[]> {
  const orderNumber = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!/^HL\d{3,}$/.test(orderNumber)) {
    contact.state.step = "track";
    return [text("Please send your order number. It starts with HL, like *HL1001*. You'll find it in your order confirmation.")];
  }
  resetState(contact);
  const order = await store.findOrder(orderNumber, contact.waId);
  if (!order) {
    return [{
      kind: "buttons",
      body: `We couldn't find order *${orderNumber}* for this WhatsApp number. If you ordered with a different number, ask us and we'll check.`,
      buttons: [{ id: "menu:ticket", title: "Ask a question" }, { id: "menu:main", title: "Main menu" }],
    }];
  }
  const lines = [
    `*Order ${order.orderNumber}*`,
    `Status: *${ORDER_STATUS_LABELS[order.status] ?? order.status}*`,
    `Total: ${formatINR(order.totalPaise)}`,
  ];
  if (order.courierName) lines.push(`Courier: ${order.courierName}`);
  if (order.awbCode) lines.push(`Tracking number: ${order.awbCode}`, `Track it: https://shiprocket.co/tracking/${encodeURIComponent(order.awbCode)}`);
  if (order.status === "pending_payment" && order.paymentUrl) lines.push(`Pay here to confirm it: ${order.paymentUrl}`);
  return [{ kind: "buttons", body: lines.join("\n"), buttons: menuButton([{ id: "menu:ticket", title: "Ask a question" }]) }];
}

async function listProductsReply(store: BotStore, value: string): Promise<OutMessage[]> {
  const products = await store.listProducts(value);
  const url = `${store.siteUrl}/category/${value}`;
  if (products.length === 0) return [{ kind: "buttons", body: `No products here yet. Please check again soon: ${url}`, buttons: menuButton([{ id: "menu:shop", title: "Other categories" }]) }];
  return [{
    kind: "list",
    body: `Tap a product to see details and order.${products.length > 10 ? `\n\nSee all of them on our website: ${url}` : ""}`,
    button: "Products",
    rows: products.slice(0, 10).map((p) => ({
      id: `prod:${p.id}`,
      title: p.name,
      description: `${formatINR(p.pricePaise)}${p.sku ? ` · Code ${p.sku}` : ""}${inStock(p) ? "" : " · Out of stock"}`,
    })),
  }];
}

async function showProduct(contact: Contact, store: BotStore, productId: string): Promise<OutMessage[]> {
  const product = await store.getProduct(productId);
  if (!product) return [text("Sorry, that product is no longer available."), mainMenu(contact, store, "Anything else we can help with?")];
  return [productCard(product, store)];
}

async function handleReplyId(contact: Contact, store: BotStore, id: string, msg: Inbound): Promise<OutMessage[] | null> {
  const colon = id.indexOf(":");
  const kind = colon === -1 ? id : id.slice(0, colon);
  const value = colon === -1 ? "" : id.slice(colon + 1);
  switch (kind) {
    case "menu":
      resetState(contact);
      if (value === "main") return [mainMenu(contact, store, "How can we help you?")];
      if (value === "shop") {
        const cats = await store.listCategories();
        if (cats.length === 0) return [text(`Our catalogue is being updated. Please visit ${store.siteUrl} soon!`)];
        return [{
          kind: "list",
          body: "What would you like to see?",
          button: "Categories",
          rows: cats.slice(0, 10).map((c) => ({ id: `cat:${c.slug}`, title: c.name })),
        }];
      }
      if (value === "order") {
        contact.state.step = "order_code";
        return [text("Please send the *product code* (shown on each product page on our website), for example *SAR-001*.")];
      }
      if (value === "track") {
        contact.state.step = "track";
        return [text("Please send your order number. It starts with HL, like *HL1001*.")];
      }
      if (value === "ticket") {
        contact.state.step = "ticket";
        return [text("Please type your question in one message. If it's about an order, include the order number (like HL1001).")];
      }
      if (value === "human") {
        contact.humanMode = true;
        contact.needsReply = true;
        return [text(`Thanks! A member of our team will reply here soon (${store.supportHours}).\n\nType *MENU* any time to go back to the automatic assistant.`)];
      }
      return [mainMenu(contact, store)];
    case "cat": {
      const subs = await store.listCategories(value);
      if (subs.length > 0) {
        return [{
          kind: "list",
          body: "Choose a type, or see everything in this category.",
          button: "Categories",
          rows: [
            { id: `catall:${value}`, title: "See all" },
            ...subs.slice(0, 9).map((c) => ({ id: `cat:${c.slug}`, title: c.name })),
          ],
        }];
      }
      return listProductsReply(store, value);
    }
    case "catall":
      return listProductsReply(store, value);
    case "prod":
      return showProduct(contact, store, value);
    case "buy": {
      const product = await store.getProduct(value);
      if (!product) return [text("Sorry, that product is no longer available."), mainMenu(contact, store, "Anything else we can help with?")];
      return startBuy(contact, store, product, null);
    }
    case "var": {
      if (contact.state.step !== "order_variant" || !contact.state.productId) return null;
      const product = await store.getProduct(contact.state.productId);
      if (!product?.variants.some((v) => v.id === value)) return null;
      return startBuy(contact, store, product, value);
    }
    case "qty":
      if (contact.state.step !== "order_qty") return null;
      return handleStep(contact, store, { ...msg, text: value, replyId: null });
    case "addr":
      if (contact.state.step !== "addr_choice") return null;
      if (value === "saved" && contact.savedAddress) {
        contact.state.address = { ...contact.savedAddress };
        return showConfirm(contact, store);
      }
      contact.state.address = {};
      contact.state.step = "addr_name";
      return [text("Please send the *full name* of the person receiving the order.")];
    case "email":
      if (contact.state.step !== "addr_email") return null;
      contact.state.address = { ...contact.state.address, email: null };
      return showConfirm(contact, store);
    case "pay":
      if (contact.state.step !== "confirm") return null;
      if (value === "cod" && !store.codEnabled) return null;
      return placeOrder(contact, store, value === "cod" ? "cod" : "razorpay");
    case "cancel":
      resetState(contact);
      return [mainMenu(contact, store, "No problem, nothing was ordered. Anything else?")];
    default:
      return null;
  }
}

async function handleStep(contact: Contact, store: BotStore, msg: Inbound): Promise<OutMessage[]> {
  const input = msg.text.trim();
  const s = contact.state;
  const addr = (s.address ??= {});

  switch (s.step) {
    case "order_code": {
      if (!input) return [text("Please type the product code, for example *SAR-001*.")];
      const found = await store.findByCode(input);
      if (!found) return [{ kind: "buttons", body: `We couldn't find a product with code *${input.slice(0, 40)}*. Please check and send it again, or browse instead.`, buttons: menuButton([{ id: "menu:shop", title: "Browse products" }]) }];
      if (!inStock(found.product)) {
        resetState(contact);
        return [productCard(found.product, store)];
      }
      return [productCard(found.product, store), ...(await startBuy(contact, store, found.product, found.variantId))];
    }
    case "order_variant":
      return [text("Please tap *Choose option* above and pick one, or type MENU to start over.")];
    case "order_qty": {
      const qty = Number(input.replace(/[^0-9]/g, ""));
      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return [text(`Please send a number from 1 to ${MAX_QTY}.`)];
      const product = s.productId ? await store.getProduct(s.productId) : null;
      if (!product) { resetState(contact); return [text("Sorry, that product is no longer available."), mainMenu(contact, store, "Anything else?")]; }
      const stock = s.variantId ? product.variants.find((v) => v.id === s.variantId)?.stock ?? 0 : product.stock;
      if (qty > stock) return [text(stock > 0 ? `Sorry, only ${stock} left. Please send a smaller number.` : "Sorry, this just went out of stock."), ...(stock > 0 ? [] : [mainMenu(contact, store, "Anything else?")])];
      s.quantity = qty;
      return askAddress(contact);
    }
    case "addr_choice":
      return [text("Please tap *Yes, use this* or *New address* above.")];
    case "addr_name":
      if (input.length < 2 || input.length > 100) return [text("Please send the full name (2 to 100 letters).")];
      addr.name = input;
      s.step = "addr_line1";
      return [text("Please send the *house/flat number, street and area*.")];
    case "addr_line1":
      if (input.length < 5 || input.length > 200) return [text("Please send the full address line (house number, street, area).")];
      addr.line1 = input.replace(/\s*\n\s*/g, ", ");
      s.step = "addr_city";
      return [text("Which *city or town*?")];
    case "addr_city":
      if (input.length < 2 || input.length > 80) return [text("Please send the city or town name.")];
      addr.city = input;
      s.step = "addr_state";
      return [text("Which *state*? (for example: Delhi, Uttar Pradesh, Uttarakhand)")];
    case "addr_state": {
      const state = matchState(input);
      if (!state) return [text("Sorry, we didn't recognise that state. Please type the full state name, like *Uttar Pradesh*.")];
      addr.state = state;
      s.step = "addr_pincode";
      return [text("And the 6-digit *pincode*?")];
    }
    case "addr_pincode": {
      const pin = input.replace(/\s/g, "");
      if (!/^[1-9][0-9]{5}$/.test(pin)) return [text("Please send a valid 6-digit pincode.")];
      addr.pincode = pin;
      s.step = "addr_email";
      return [{ kind: "buttons", body: "Send your *email* for the invoice and order updates, or tap Skip.", buttons: [{ id: "email:skip", title: "Skip" }] }];
    }
    case "addr_email": {
      const email = input.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) {
        return [{ kind: "buttons", body: "That doesn't look like an email address. Please send it again, or tap Skip.", buttons: [{ id: "email:skip", title: "Skip" }] }];
      }
      addr.email = email;
      return showConfirm(contact, store);
    }
    case "confirm":
      return [text("Please tap *Pay online*, *Cash on delivery* or *Cancel* on the summary above.")];
    case "track":
      return trackOrder(contact, store, input);
    case "ticket": {
      const message = input || `[${msg.kind} sent]`;
      const orderNumber = message.toUpperCase().match(/HL\s?\d{3,}/)?.[0]?.replace(/\s/g, "") ?? null;
      const { ticketNumber } = await store.createTicket({ waId: contact.waId, name: contact.profileName, message: message.slice(0, 4000), orderNumber });
      resetState(contact);
      contact.needsReply = true;
      return [{
        kind: "buttons",
        body: `Thank you! Your ticket number is *${ticketNumber}*. Our team will reply here (${store.supportHours}).`,
        buttons: menuButton(),
      }];
    }
    default: {
      // Not in the middle of anything: try to be helpful with free text.
      if (/^HL\s?\d{3,}$/i.test(input)) return trackOrder(contact, store, input);
      if (input && input.length <= 40 && !/\s/.test(input) && /\d/.test(input)) {
        const found = await store.findByCode(input);
        if (found) return [productCard(found.product, store)];
      }
      return [mainMenu(contact, store)];
    }
  }
}

/**
 * Handles one customer message. Changes `contact` in place (the caller saves
 * it) and returns the replies to send, in order.
 */
export async function handleInbound(contact: Contact, msg: Inbound, store: BotStore): Promise<OutMessage[]> {
  if (msg.profileName) contact.profileName = msg.profileName;
  const word = msg.text.trim().toLowerCase().replace(/[!.?]+$/, "");

  if (contact.humanMode) {
    if (word === "menu" || word === "bot") {
      contact.humanMode = false;
      resetState(contact);
      return [mainMenu(contact, store, "You're back with the automatic assistant. How can we help?")];
    }
    return []; // A person from the team replies from /admin.
  }

  if (msg.replyId) {
    const out = await handleReplyId(contact, store, msg.replyId, msg);
    if (out) return out;
    // A button from an old message: start again.
    resetState(contact);
    return [mainMenu(contact, store, "That option has expired. How can we help?")];
  }

  const inTicket = contact.state.step === "ticket";
  if (RESET_WORDS.has(word) && (!inTicket || word === "menu" || word === "cancel")) {
    const wasBusy = Boolean(contact.state.step);
    resetState(contact);
    return [mainMenu(contact, store, wasBusy && word === "cancel" ? "Okay, cancelled. How else can we help?" : undefined)];
  }

  return handleStep(contact, store, msg);
}
