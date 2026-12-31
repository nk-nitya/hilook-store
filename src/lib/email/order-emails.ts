import { formatINR } from "@/lib/format";
import type { Order, OrderItem } from "@/lib/types";

export type OrderEmailKind = "confirmed" | "shipped" | "cancelled" | "refunded";
export type OwnerEmailKind = "new_order" | "paid_out_of_stock";
export type EmailContent = { subject: string; html: string; text: string };
export type EmailShop = { name: string; siteUrl: string; email: string; phone: string };

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const itemName = (i: OrderItem) => (i.variant_name ? `${i.name} (${i.variant_name})` : i.name);

function totals(order: Order): Array<[string, string]> {
  return [
    ["Subtotal", formatINR(order.subtotal_paise)],
    ["Shipping", order.shipping_paise === 0 ? "Free" : formatINR(order.shipping_paise)],
    ...(order.cod_fee_paise > 0 ? [["Cash on delivery fee", formatINR(order.cod_fee_paise)] as [string, string]] : []),
    ["Total", formatINR(order.total_paise)],
  ];
}

function addressLines(order: Order): string[] {
  return [
    order.shipping_name,
    order.address_line1,
    ...(order.address_line2 ? [order.address_line2] : []),
    `${order.city}, ${order.state} ${order.pincode}`,
    order.phone,
  ];
}

/** One simple layout for every order email, in plain tables so all mail apps show it. */
function render(input: {
  shop: EmailShop;
  title: string;
  paragraphs: string[];
  button: { label: string; url: string } | null;
  order: Order;
  items: OrderItem[];
  footer: string;
}): { html: string; text: string } {
  const { shop, order, items } = input;
  const e = escapeHtml;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${e(input.title)}</title></head>
<body style="margin:0;padding:24px 12px;background:#f7f0e8;font-family:Arial,Helvetica,sans-serif;color:#33242a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#702d3b;color:#f3dfc1;padding:20px 28px;font-size:18px;font-weight:bold;letter-spacing:1px">${e(shop.name)}</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:26px;font-weight:normal;color:#702d3b">${e(input.title)}</h1>
${input.paragraphs.map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6">${e(p)}</p>`).join("\n")}
${input.button ? `<p style="margin:22px 0"><a href="${e(input.button.url)}" style="background:#702d3b;color:#ffffff;text-decoration:none;padding:13px 24px;border-radius:999px;font-size:15px;display:inline-block">${e(input.button.label)}</a></p>` : ""}
<p style="margin:26px 0 8px;font-size:13px;color:#7a656b">Order #${e(order.order_number)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-top:1px solid #eadfd3">
${items.map((i) => `<tr><td style="padding:10px 0;border-bottom:1px solid #eadfd3">${e(itemName(i))} × ${i.quantity}</td><td align="right" style="padding:10px 0;border-bottom:1px solid #eadfd3;white-space:nowrap">${e(formatINR(i.unit_price_paise * i.quantity))}</td></tr>`).join("\n")}
${totals(order).map(([k, v]) => `<tr><td style="padding:6px 0${k === "Total" ? ";font-weight:bold" : ""}">${k}</td><td align="right" style="padding:6px 0${k === "Total" ? ";font-weight:bold" : ""}">${e(v)}</td></tr>`).join("\n")}
</table>
<p style="margin:22px 0 6px;font-size:13px;color:#7a656b">Delivery address</p>
<p style="margin:0;font-size:14px;line-height:1.6">${addressLines(order).map(e).join("<br>")}</p>
</td></tr>
<tr><td style="background:#fbf6f0;padding:18px 28px;font-size:12px;line-height:1.6;color:#7a656b">${e(input.footer)}</td></tr>
</table></body></html>`;

  const text = [
    input.title,
    "",
    ...input.paragraphs.flatMap((p) => [p, ""]),
    ...(input.button ? [`${input.button.label}: ${input.button.url}`, ""] : []),
    `Order #${order.order_number}`,
    ...items.map((i) => `- ${itemName(i)} x ${i.quantity}: ${formatINR(i.unit_price_paise * i.quantity)}`),
    ...totals(order).map(([k, v]) => `${k}: ${v}`),
    "",
    "Delivery address:",
    ...addressLines(order),
    "",
    input.footer,
  ].join("\n");
  return { html, text };
}

export function customerEmail(kind: OrderEmailKind, order: Order, items: OrderItem[], shop: EmailShop): EmailContent {
  const cod = order.payment_method === "cod";
  const total = formatINR(order.total_paise);
  const n = order.order_number;
  const copy: Record<OrderEmailKind, { subject: string; title: string; paragraphs: string[] }> = {
    confirmed: {
      subject: `Your order #${n} is confirmed`,
      title: "Thank you for your order",
      paragraphs: [
        cod ? `Your order is confirmed. Please keep ${total} ready to pay when it arrives.` : `We have received your payment of ${total}.`,
        "We pack orders within 1 to 3 working days. You will get another email when yours ships.",
      ],
    },
    shipped: {
      subject: `Your order #${n} is on its way`,
      title: "Your order is on its way",
      paragraphs: [
        order.awb_code
          ? `It is travelling with ${order.courier_name || "our courier"}. Tracking number: ${order.awb_code}.`
          : `It is travelling with ${order.courier_name || "our courier"}.`,
        ...(cod ? [`Please keep ${total} ready to pay when it arrives.`] : []),
        "Tip: record a short video while you open the parcel. If anything is damaged or wrong, it helps us settle it quickly.",
      ],
    },
    cancelled: {
      subject: `Your order #${n} is cancelled`,
      title: "Your order is cancelled",
      paragraphs: cod
        ? ["This order is cancelled and there is nothing to pay."]
        : ["This order is cancelled. We will refund your payment to the method you paid with, and email you when it is done."],
    },
    refunded: {
      subject: `Refund for your order #${n}`,
      title: "Your refund is on its way",
      paragraphs: [
        cod
          ? "We have refunded this order by bank transfer or UPI."
          : "We have refunded this order to the method you paid with. Banks usually take 5 to 7 working days to show it.",
      ],
    },
  };
  const c = copy[kind];
  // WhatsApp customers have no account here, so they get no order page link.
  const button = order.user_id ? { label: "View your order", url: `${shop.siteUrl}/account/orders/${order.id}` } : null;
  const footer = `Questions? Reply to this email or call ${shop.phone}. ${shop.name}, ${shop.siteUrl}`;
  return { subject: c.subject, ...render({ shop, title: c.title, paragraphs: c.paragraphs, button, order, items, footer }) };
}

export function ownerEmail(kind: OwnerEmailKind, order: Order, items: OrderItem[], shop: EmailShop): EmailContent {
  const cod = order.payment_method === "cod";
  const total = formatINR(order.total_paise);
  const via = order.source === "whatsapp" ? " It came from WhatsApp." : "";
  const c =
    kind === "new_order"
      ? {
          subject: `New order #${order.order_number}: ${total}${cod ? " (cash on delivery)" : ""}`,
          title: `New order for ${total}`,
          paragraphs: [`${cod ? "The customer will pay in cash on delivery." : "The customer has paid online."}${via} Please pack it within 1 to 3 working days.`],
        }
      : {
          subject: `Action needed: order #${order.order_number} is paid but out of stock`,
          title: "Paid, but out of stock",
          paragraphs: [
            `The customer paid ${total}, but an item sold out at the same moment.${via} Contact them, or refund the payment in Razorpay and set the order to Refunded.`,
          ],
        };
  const customer = order.email ? `Customer email: ${order.email}. ` : "";
  return {
    subject: c.subject,
    ...render({
      shop,
      title: c.title,
      paragraphs: c.paragraphs,
      button: { label: "Open in Admin", url: `${shop.siteUrl}/admin/orders/${order.id}` },
      order,
      items,
      footer: `${customer}Your website sent this alert automatically.`,
    }),
  };
}
