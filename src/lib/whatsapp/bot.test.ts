import { describe, expect, it } from "vitest";
import { handleInbound } from "./bot";
import type { BotProduct, BotStore, Contact, Inbound, OutMessage } from "./types";

const SAREE: BotProduct = {
  id: "11111111-1111-4111-8111-111111111111", slug: "silk-saree", name: "Silk Saree", sku: "SAR-001",
  pricePaise: 100, mrpPaise: 500, stock: 5, imageUrl: "https://example.com/s.jpg", variants: [],
};
const RING: BotProduct = {
  id: "22222222-2222-4222-8222-222222222222", slug: "ring", name: "Ring", sku: "JEW-001",
  pricePaise: 100, mrpPaise: null, stock: 3, imageUrl: null,
  variants: [
    { id: "33333333-3333-4333-8333-333333333333", name: "Gold", sku: "JEW-001-G", pricePaise: 100, stock: 2 },
    { id: "44444444-4444-4444-8444-444444444444", name: "Silver", sku: "JEW-001-S", pricePaise: 100, stock: 0 },
  ],
};

function fakeStore(overrides: Partial<BotStore> = {}) {
  const calls = { orders: [] as unknown[], tickets: [] as unknown[] };
  const products = [SAREE, RING];
  const store: BotStore = {
    siteUrl: "https://shop.test",
    storeName: "Hi-Look",
    supportHours: "10 to 7",
    codEnabled: true,
    listCategories: async (parent) =>
      parent === "home-furnishing" ? [{ slug: "cushion-covers", name: "Cushion Covers" }]
      : parent ? [] : [{ slug: "sarees", name: "Sarees" }, { slug: "home-furnishing", name: "Home Furnishing" }],
    listProducts: async (slug) => (slug === "sarees" ? [SAREE] : []),
    getProduct: async (id) => products.find((p) => p.id === id) ?? null,
    findByCode: async (code) => {
      for (const p of products) {
        if (p.sku?.toLowerCase() === code.toLowerCase()) return { product: p, variantId: null };
        const v = p.variants.find((x) => x.sku?.toLowerCase() === code.toLowerCase());
        if (v) return { product: p, variantId: v.id };
      }
      return null;
    },
    quote: async ({ quantity, method }) => ({
      ok: true, itemName: "Silk Saree", subtotalPaise: 100 * quantity, shippingPaise: 7900,
      codFeePaise: method === "cod" ? 4900 : 0, totalPaise: 100 * quantity + 7900 + (method === "cod" ? 4900 : 0),
    }),
    placeOrder: async (input) => {
      calls.orders.push(input);
      return { ok: true, orderNumber: "HL1001", totalPaise: 8000, paymentUrl: input.method === "razorpay" ? "https://rzp.io/l/abc" : null };
    },
    findOrder: async (n, waId) =>
      n === "HL1001" && waId === "919876543210"
        ? { orderNumber: "HL1001", status: "shipped", totalPaise: 8000, courierName: "Delhivery", awbCode: "AWB1", paymentUrl: null, createdAt: "" }
        : null,
    createTicket: async (input) => {
      calls.tickets.push(input);
      return { ticketNumber: "TK1001" };
    },
    ...overrides,
  };
  return { store, calls };
}

function newContact(): Contact {
  return { waId: "919876543210", profileName: null, state: {}, humanMode: false, needsReply: false, savedAddress: null };
}

let n = 0;
function say(textOrId: string, isReply = false): Inbound {
  n += 1;
  return { waId: "919876543210", profileName: "Asha Rao", messageId: `wamid.${n}`, text: isReply ? "tap" : textOrId, replyId: isReply ? textOrId : null, kind: isReply ? "interactive" : "text" };
}

function bodyOf(m: OutMessage): string {
  return m.kind === "text" ? m.text : m.body;
}

describe("WhatsApp bot", () => {
  it("greets with the main menu", async () => {
    const { store } = fakeStore();
    const c = newContact();
    const out = await handleInbound(c, say("Hi"), store);
    expect(out).toHaveLength(1);
    expect(out[0].kind).toBe("list");
    expect(bodyOf(out[0])).toContain("Hi Asha");
    expect(c.profileName).toBe("Asha Rao");
  });

  it("browses categories and products", async () => {
    const { store } = fakeStore();
    const c = newContact();
    const cats = await handleInbound(c, say("menu:shop", true), store);
    expect(cats[0].kind === "list" && cats[0].rows[0].id).toBe("cat:sarees");
    const subs = await handleInbound(c, say("cat:home-furnishing", true), store);
    expect(subs[0].kind === "list" && subs[0].rows.map((r) => r.id)).toEqual(["catall:home-furnishing", "cat:cushion-covers"]);
    const prods = await handleInbound(c, say("cat:sarees", true), store);
    expect(prods[0].kind === "list" && prods[0].rows[0].id).toBe(`prod:${SAREE.id}`);
    const card = await handleInbound(c, say(`prod:${SAREE.id}`, true), store);
    expect(card[0].kind).toBe("buttons");
    expect(bodyOf(card[0])).toContain("SAR-001");
    expect(card[0].kind === "buttons" && card[0].imageUrl).toBe(SAREE.imageUrl);
  });

  it("takes a full online-payment order by product code", async () => {
    const { store, calls } = fakeStore();
    const c = newContact();
    await handleInbound(c, say("menu:order", true), store);
    expect(c.state.step).toBe("order_code");
    const found = await handleInbound(c, say("sar-001"), store);
    expect(c.state.step).toBe("order_qty");
    expect(found.at(-1)?.kind).toBe("buttons");
    await handleInbound(c, say("qty:2", true), store);
    expect(c.state.step).toBe("addr_name");
    await handleInbound(c, say("Asha Rao"), store);
    await handleInbound(c, say("12 MG Road, Sector 5"), store);
    await handleInbound(c, say("Dehradun"), store);
    const badState = await handleInbound(c, say("Narnia"), store);
    expect(bodyOf(badState[0])).toMatch(/didn't recognise/);
    await handleInbound(c, say("uttarakhand"), store);
    const badPin = await handleInbound(c, say("12345"), store);
    expect(bodyOf(badPin[0])).toMatch(/6-digit/);
    await handleInbound(c, say("248001"), store);
    const summary = await handleInbound(c, say("email:skip", true), store);
    expect(c.state.step).toBe("confirm");
    expect(bodyOf(summary[0])).toContain("Uttarakhand - 248001");
    expect(summary[0].kind === "buttons" && summary[0].buttons.map((b) => b.id)).toEqual(["pay:razorpay", "pay:cod", "cancel"]);
    const paid = await handleInbound(c, say("pay:razorpay", true), store);
    expect(paid[0]).toMatchObject({ kind: "link", url: "https://rzp.io/l/abc" });
    expect(calls.orders[0]).toMatchObject({
      productId: SAREE.id, quantity: 2, method: "razorpay",
      address: { name: "Asha Rao", city: "Dehradun", state: "Uttarakhand", pincode: "248001", email: null },
    });
    expect(c.state).toEqual({});
    expect(c.savedAddress?.pincode).toBe("248001");
  });

  it("reuses the saved address and supports cash on delivery", async () => {
    const { store, calls } = fakeStore();
    const c = newContact();
    c.savedAddress = { name: "Asha", line1: "12 MG Road", city: "Delhi", state: "Delhi", pincode: "110085", email: "a@b.co" };
    await handleInbound(c, say(`buy:${SAREE.id}`, true), store);
    const ask = await handleInbound(c, say("1"), store);
    expect(c.state.step).toBe("addr_choice");
    expect(bodyOf(ask[0])).toContain("110085");
    await handleInbound(c, say("addr:saved", true), store);
    const done = await handleInbound(c, say("pay:cod", true), store);
    expect(bodyOf(done[0])).toContain("HL1001");
    expect(calls.orders[0]).toMatchObject({ method: "cod" });
  });

  it("asks for a variant and hides sold-out options", async () => {
    const { store } = fakeStore();
    const c = newContact();
    const out = await handleInbound(c, say(`buy:${RING.id}`, true), store);
    expect(out[0].kind === "list" && out[0].rows.map((r) => r.title)).toEqual(["Gold"]);
    await handleInbound(c, say(`var:${RING.variants[0].id}`, true), store);
    expect(c.state).toMatchObject({ step: "order_qty", variantId: RING.variants[0].id });
    const tooMany = await handleInbound(c, say("5"), store);
    expect(bodyOf(tooMany[0])).toMatch(/only 2 left/);
  });

  it("does not accept COD when it is turned off", async () => {
    const { store, calls } = fakeStore({ codEnabled: false });
    const c = newContact();
    c.savedAddress = { name: "Asha", line1: "12 MG Road", city: "Delhi", state: "Delhi", pincode: "110085", email: null };
    await handleInbound(c, say(`buy:${SAREE.id}`, true), store);
    await handleInbound(c, say("1"), store);
    const summary = await handleInbound(c, say("addr:saved", true), store);
    expect(summary[0].kind === "buttons" && summary[0].buttons.map((b) => b.id)).toEqual(["pay:razorpay", "cancel"]);
    const out = await handleInbound(c, say("pay:cod", true), store);
    expect(bodyOf(out[0])).toMatch(/expired/);
    expect(calls.orders).toHaveLength(0);
  });

  it("tracks only the customer's own orders", async () => {
    const { store } = fakeStore();
    const c = newContact();
    const out = await handleInbound(c, say("hl 1001"), store);
    expect(bodyOf(out[0])).toContain("Shipped");
    expect(bodyOf(out[0])).toContain("AWB1");
    const other = { ...newContact(), waId: "919000000000" };
    const nope = await handleInbound(other, { ...say("HL1001"), waId: other.waId }, store);
    expect(bodyOf(nope[0])).toMatch(/couldn't find/);
  });

  it("creates a ticket and flags the chat for a reply", async () => {
    const { store, calls } = fakeStore();
    const c = newContact();
    await handleInbound(c, say("menu:ticket", true), store);
    const out = await handleInbound(c, say("Where is my order hl1001? It is late"), store);
    expect(bodyOf(out[0])).toContain("TK1001");
    expect(calls.tickets[0]).toMatchObject({ orderNumber: "HL1001" });
    expect(c.needsReply).toBe(true);
  });

  it("goes quiet in human mode until the customer types MENU", async () => {
    const { store } = fakeStore();
    const c = newContact();
    await handleInbound(c, say("menu:human", true), store);
    expect(c.humanMode).toBe(true);
    expect(await handleInbound(c, say("Hello? Need help with a saree"), store)).toEqual([]);
    const back = await handleInbound(c, say("Menu"), store);
    expect(c.humanMode).toBe(false);
    expect(back[0].kind).toBe("list");
  });

  it("restarts on stale buttons and on cancel", async () => {
    const { store } = fakeStore();
    const c = newContact();
    const stale = await handleInbound(c, say("qty:2", true), store);
    expect(bodyOf(stale[0])).toMatch(/expired/);
    await handleInbound(c, say("menu:order", true), store);
    await handleInbound(c, say("cancel"), store);
    expect(c.state).toEqual({});
  });
});
