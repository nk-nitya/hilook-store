"use client";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { ProductImage } from "@/components/product-image";
import { formatINR } from "@/lib/format";
import { INDIAN_STATES } from "@/lib/states";

type Address = {
  shippingName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
};

type Quote = {
  problems: string[];
  subtotalPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  totalPaise: number;
  serviceable: boolean;
  etdDays: number | null;
};

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (r: { error?: { description?: string } }) => void) => void;
    };
  }
}

export function CheckoutForm({
  email,
  contactEmail: initialContactEmail,
  initial,
  codEnabled,
  codFeePaise,
}: {
  email: string;
  /** Only for shoppers who logged in with a mobile number */
  contactEmail: string;
  initial: Address;
  codEnabled: boolean;
  codFeePaise: number;
}) {
  const [agreed, setAgreed] = useState(false);
  const [contactEmail, setContactEmail] = useState(initialContactEmail);
  const router = useRouter();
  const { lines, ready, clear } = useCart();
  const [address, setAddress] = useState<Address>(initial);
  const [method, setMethod] = useState<"razorpay" | "cod">("razorpay");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const items = lines.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.quantity }));
  const itemsKey = JSON.stringify(items);

  const refreshQuote = useCallback(async () => {
    if (!/^[1-9][0-9]{5}$/.test(address.pincode) || JSON.parse(itemsKey).length === 0) {
      setQuote(null);
      return;
    }
    const res = await fetch("/api/checkout/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: JSON.parse(itemsKey), pincode: address.pincode, paymentMethod: method }),
    });
    const json = await res.json();
    if (res.ok) {
      setQuote(json);
      setError(null);
    } else setError(json.error ?? "Could not calculate shipping.");
  }, [address.pincode, itemsKey, method]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch a fresh price quote when inputs change
    refreshQuote();
  }, [refreshQuote]);

  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setAddress((a) => ({ ...a, [k]: k === "pincode" || k === "phone" ? e.target.value.replace(/\D/g, "") : e.target.value }));

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, address, paymentMethod: method, acceptTerms: agreed, ...(email ? {} : { contactEmail: contactEmail.trim() }) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not place the order.");

      if (json.mode === "cod") {
        clear();
        router.push(`/account/orders/${json.orderId}?placed=1`);
        return;
      }

      if (!window.Razorpay) throw new Error("Payment window did not load. Please refresh and try again.");
      const rz = json.razorpay;
      const checkout = new window.Razorpay({
        key: rz.key,
        order_id: rz.orderId,
        amount: rz.amount,
        currency: rz.currency,
        name: rz.name,
        description: `Order ${json.orderNumber}`,
        prefill: rz.prefill,
        theme: { color: "#702d3b" },
        handler: async (r: RazorpayResponse) => {
          const v = await fetch("/api/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: json.orderId, ...r }),
          });
          const vj = await v.json();
          if (!v.ok) {
            setError(vj.error ?? "Payment could not be verified.");
            setBusy(false);
            return;
          }
          clear();
          router.push(`/account/orders/${json.orderId}?placed=1`);
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      checkout.on("payment.failed", (r) => {
        setError(r.error?.description ?? "Payment failed. Please try again.");
        setBusy(false);
      });
      checkout.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  if (!ready) return <p className="py-12 text-center text-muted">Loading...</p>;
  if (lines.length === 0) return <p className="py-12 text-center text-muted">Your cart is empty.</p>;

  return (
    <form onSubmit={placeOrder} className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <div className="space-y-6">
        <h1 className="font-display text-3xl">Checkout</h1>
        <section className="card grid gap-4 p-5 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">Delivery address</h2>
          {email ? (
            <p className="text-sm text-muted sm:col-span-2">Order updates will be sent to {email}</p>
          ) : (
            <Field label="Email for order updates" className="sm:col-span-2">
              <input required type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="input" autoComplete="email" placeholder="you@example.com" />
            </Field>
          )}
          <Field label="Full name" className="sm:col-span-2">
            <input required value={address.shippingName} onChange={set("shippingName")} className="input" autoComplete="name" />
          </Field>
          <Field label="Mobile number">
            <input required inputMode="numeric" maxLength={10} value={address.phone} onChange={set("phone")} className="input" autoComplete="tel-national" />
          </Field>
          <Field label="Pincode">
            <input required inputMode="numeric" maxLength={6} value={address.pincode} onChange={set("pincode")} className="input" autoComplete="postal-code" />
          </Field>
          <Field label="House, building, street" className="sm:col-span-2">
            <input required value={address.addressLine1} onChange={set("addressLine1")} className="input" autoComplete="address-line1" />
          </Field>
          <Field label="Area, landmark (optional)" className="sm:col-span-2">
            <input value={address.addressLine2} onChange={set("addressLine2")} className="input" autoComplete="address-line2" />
          </Field>
          <Field label="City">
            <input required value={address.city} onChange={set("city")} className="input" autoComplete="address-level2" />
          </Field>
          <Field label="State">
            <select required value={address.state} onChange={set("state")} className="input">
              <option value="">Choose...</option>
              {INDIAN_STATES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </section>

        <section className="card space-y-3 p-5">
          <h2 className="font-semibold">Payment</h2>
          <label className="flex items-center gap-3">
            <input type="radio" name="method" checked={method === "razorpay"} onChange={() => setMethod("razorpay")} />
            <span>Pay online: UPI, cards, netbanking, wallets</span>
          </label>
          {codEnabled && (
            <label className="flex items-center gap-3">
              <input type="radio" name="method" checked={method === "cod"} onChange={() => setMethod("cod")} />
              <span>
                Cash on delivery{codFeePaise > 0 && <span className="text-muted"> (adds a {formatINR(codFeePaise)} fee)</span>}
              </span>
            </label>
          )}
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-[1.75rem] border border-sand bg-white/80 p-6 shadow-[0_30px_60px_-40px_rgba(74,28,39,0.6)] lg:sticky lg:top-32 lg:mt-12">
        <h2 className="font-display text-2xl">Order <em className="accent text-brand-600">summary</em></h2>
        <ul className="space-y-3 text-sm">
          {lines.map((l) => (
            <li key={`${l.productId}:${l.variantId}`} className="flex items-center gap-3">
              <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                <ProductImage src={l.image} alt="" className="h-full w-full" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1">{l.name}</span>
                <span className="text-xs text-muted">{l.variantName ? `${l.variantName} · ` : ""}Qty {l.quantity}</span>
              </span>
              <span className="font-medium">{formatINR(l.pricePaise * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <hr className="border-sand" />
        {quote ? (
          <dl className="space-y-1 text-sm">
            <Row label="Subtotal" value={formatINR(quote.subtotalPaise)} />
            <Row label="Shipping" value={quote.shippingPaise === 0 ? "Free" : formatINR(quote.shippingPaise)} />
            {quote.codFeePaise > 0 && <Row label="Cash on delivery fee" value={formatINR(quote.codFeePaise)} />}
            <div className="flex items-baseline justify-between border-t border-sand pt-3 font-semibold">
              <dt>Total</dt>
              <dd className="font-display text-3xl text-brand-800">{formatINR(quote.totalPaise)}</dd>
            </div>
            {quote.etdDays && <p className="text-xs text-muted">Estimated delivery in {quote.etdDays} days</p>}
            {!quote.serviceable && <p className="text-sm text-red-700">Sorry, we cannot deliver to this pincode yet.</p>}
            {quote.problems.map((p) => (
              <p key={p} className="text-sm text-red-700">{p}</p>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted">Enter your pincode to see shipping and the total.</p>
        )}
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-brand-600" />
          <span>
            I am 18 or older, and I agree to the{" "}
            <Link href="/policies/terms" target="_blank" className="text-brand-700 underline">terms</Link>,{" "}
            <Link href="/policies/refunds" target="_blank" className="text-brand-700 underline">returns policy</Link> and{" "}
            <Link href="/policies/privacy" target="_blank" className="text-brand-700 underline">privacy policy</Link>.
          </span>
        </label>
        <p className="text-xs text-muted">All sales are final, except for damaged, faulty, wrong or late items, as our returns policy explains.</p>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <button
          className="btn w-full py-3.5 text-base"
          disabled={busy || !quote || !quote.serviceable || quote.problems.length > 0}
        >
          {busy ? "Please wait..." : method === "cod" ? "Place order" : `Pay ${quote ? formatINR(quote.totalPaise) : ""}`}
        </button>
        <p className="text-center text-xs text-muted">Payments are processed securely by Razorpay.</p>
      </aside>
    </form>
  );
}

function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
