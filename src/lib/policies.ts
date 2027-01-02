import { BUSINESS, businessName, REPORT_WITHIN, TERMS_VERSION } from "@/lib/business";
import { env } from "@/lib/env";

// Your business name, address and complaints contact come from src/lib/business.ts.
// Lines starting with "## " are headings.
// When you change the terms or privacy policy, update TERMS_VERSION there too.

const only = (value: string, line: string) => (value ? `${line}\n` : "");
const updated = () =>
  `Last updated: ${new Date(`${TERMS_VERSION}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}`;

const contactLines = () =>
  `Business name: ${businessName()}
${only(BUSINESS.owner, `Proprietor: ${BUSINESS.owner}`)}${only(BUSINESS.address, `Address: ${BUSINESS.address}`)}Email: ${env.supportEmail()}
${only(env.supportPhone(), `Phone: ${env.supportPhone()}`)}${only(BUSINESS.gstin, `GSTIN: ${BUSINESS.gstin}`)}Hours: ${BUSINESS.hours}`;

const complaintLines = () =>
  `${only(BUSINESS.grievanceOfficer, `Grievance officer: ${BUSINESS.grievanceOfficer}`)}Send a complaint on our complaints page (${env.siteUrl()}/complaints) or write to ${env.supportEmail()}. You get a complaint number and a copy of what you sent. We reply within 48 hours and aim to settle it within one month.`;

export const POLICIES: Record<string, { title: string; body: () => string }> = {
  contact: {
    title: "Contact us",
    body: () => `We are happy to help with orders, sizes, delivery and returns.

${contactLines()}

## Complaints
${complaintLines()}`,
  },
  shipping: {
    title: "Shipping policy",
    body: () => `We ship across India through trusted courier partners.

• Orders are packed and handed to the courier within 1 to 3 working days.
• Delivery usually takes 3 to 7 working days after dispatch, depending on your pincode.
• Shipping charges, and the cash on delivery fee if you choose it, are shown at checkout before you pay.
• Your tracking number appears under My orders once your order ships.
• If your order is much later than expected, tell us. If we cannot deliver it, you get a full refund.`,
  },
  refunds: {
    title: "Returns, cancellations and refunds",
    body: () => `${updated()}

## All sales are final
Please choose carefully. We do not accept returns or give refunds or exchanges because you changed your mind, ordered the wrong size, colour or quantity, or no longer need the item.

The only exceptions are the ones on this page: an item that is damaged, faulty, wrong or not as described, an order that arrives late or never arrives, and anything else the law requires.

## Cancelling an order
You can cancel free of charge any time before your order ships. Contact us with your order number.

## Damaged or wrong items
• Check your parcel when it arrives. If something is damaged, missing, not what you ordered or not as described, tell us within ${REPORT_WITHIN} of delivery.
• Send photos or an unboxing video that show the problem, with your order number. This helps us settle it quickly.
• Once we have checked it, we will replace the item or refund you in full, whichever you prefer, and we pay for the return courier.

## What we cannot take back
Items that were used, worn, washed, altered or damaged after delivery, unless they have a hidden fault (see below). Please keep the item unused, with its tags and packing, until we reply.

## Hidden faults
If an item has a genuine fault that you could not see when it arrived, tell us as soon as you notice it, even after ${REPORT_WITHIN}. We will look at it fairly. Nothing in this policy takes away the rights you have under consumer law.

## Late or missing orders
If your order has not arrived by the delivery time we gave you, tell us. If it is lost, you get a full refund. If it arrives late and you no longer want it, you can return it unused for a full refund, unless the delay was caused by something outside our control.

## How refunds are paid
• Online payments go back to the original payment method within 5 to 7 working days after we approve the refund.
• Cash on delivery refunds are paid by bank transfer or UPI.
• If an order never arrives, or we cancel it, you get back everything you paid, including shipping and fees.`,
  },
  terms: {
    title: "Terms and conditions",
    body: () => `${updated()}

These terms are an agreement between you and ${businessName()}${BUSINESS.owner && `, a proprietorship owned by ${BUSINESS.owner}`} ("we", "us"). By ticking the box at checkout or using this website, you agree to them. Please read them with our privacy, shipping and returns policies.

## 1. Who can order
You must be 18 or older to create an account or place an order. If you are younger, a parent or guardian must order for you.

## 2. Your account
• Give correct details and keep them up to date.
• Keep your login codes private. We will never ask you for a login code, card number or UPI PIN by phone, email or WhatsApp.
• Tell us straight away if you think someone else has used your account.
• You can delete your account at any time from your profile.

## 3. Orders
• Your order is an offer to buy. It is accepted when we confirm it.
• We may refuse or cancel an order if an item is out of stock, the price or description was clearly wrong, we cannot deliver to your address, or we reasonably suspect fraud. If you have paid, you get a full refund.
• We may limit quantities, and the number of open cash on delivery orders per customer.

## 4. Prices and payment
• Prices are in Indian Rupees and include taxes unless we say otherwise. You see the full total, with shipping and any fee, before you pay.
• Online payments are handled by Razorpay. An order is confirmed only after the payment is received.
• Please have the exact amount ready for cash on delivery.

## 5. Products
• We try to show every product accurately. Colours can look different on different screens, and handmade pieces vary slightly.

## 6. Product photos and AI
• Our product photos start as real photos of the products we sell. We may use artificial intelligence (AI) tools to improve them, for example to correct lighting, sharpen details, or change or clean up the background.
• We do not use AI to hide a flaw, or to change a product's real colour, design, size, material or what is included.
• Props, models, rooms and backgrounds in a photo may be created with AI. They are only for display and are not part of what you buy.
• Small differences in shade or texture can remain. The product name, description and size details tell you what you will receive.
• If a photo makes something unclear, ask us before you order. If the item you receive does not match its photo or description, our returns policy covers you.

## 7. Delivery, returns and refunds
All sales are final. We give refunds or replacements only for the exceptions in our returns policy, such as damaged, faulty or wrong items, or where the law requires it. Our shipping policy and returns policy explain these. They are part of these terms.

## 8. What you must not do
You must not:
• try to break into this website, another person's account, our admin pages or our systems;
• test, scan or attack our security without our written permission;
• use bots, scrapers or other automated tools to copy the website, place orders or overload it;
• upload viruses, harmful code or files that are not genuine photos;
• place fake orders, use someone else's payment details, or misuse refunds or cash on delivery;
• copy our website or pretend to be us.
We may block accounts, cancel orders and report these acts to the authorities. Hacking and online fraud are offences under Indian law, including the Information Technology Act, 2000.

## 9. Reporting a security problem
If you find a weakness by accident, please report it on our complaints page and choose "Report a security problem". Do not look at other people's data, change anything, or share the problem publicly before we have fixed it.

## 10. Our content
The Hi-Look name, logo, designs, photos and text belong to us or our partners. You may not use them for business without our written permission.

## 11. Our responsibility
• We are responsible for the products we sell, as consumer law requires. Nothing in these terms takes away your legal rights.
• As far as the law allows, we are not responsible for losses we could not reasonably have expected, or for business losses.
• As far as the law allows, you are responsible for losses we suffer because you broke section 8.
• We are not responsible for delays caused by events outside our control, such as floods, strikes or network failures. We will tell you, and you may cancel for a full refund.

## 12. Security
We use technical measures to protect this website and your data. No website can promise to be completely safe from every attack, so please keep your login codes and devices secure too.

## 13. Changes
We may update these terms. The terms you agreed to when you ordered apply to that order.

## 14. Complaints
${complaintLines()}

## 15. Law
These terms follow the laws of India. ${BUSINESS.city ? `Disputes go to the courts of ${BUSINESS.city}, but you may` : "You may"} always use the consumer commission that consumer law gives you.

## 16. Who we are
${contactLines()}`,
  },
  privacy: {
    title: "Privacy policy",
    body: () => `${updated()}

This policy explains what personal data ${businessName()} collects, why, and what you can do about it.

## What we collect
• Account: your email or mobile number, and the username, name and photo you choose to add.
• Orders: your name, phone number, delivery address, what you bought and how you paid.
• Messages: what you write to us in a complaint, by email or on WhatsApp.
• Security: your internet (IP) address, for a short time, to block too many attempts.
We do not ask for your date of birth, and we never see or store your card number or UPI PIN.

## Why we use it
We use it to log you in, deliver your order, take payment, give refunds, answer you, prevent fraud and keep tax records. We do not sell it, and we do not use it for advertising.

## Who we share it with
Only the companies that help us run the shop, and only what each one needs:
• Razorpay, for payments
• Shiprocket and its couriers, for delivery
• Supabase, which stores our database
• Vercel, which hosts this website
• Brevo, which sends login and order emails
${only(env.botCheckSiteKey(), "• Cloudflare, which checks that a person, not a bot, is logging in")}• WhatsApp (Meta), if you message or order from us there
Some of them may process data outside India. We also share data when the law requires it.

## Cookies and saved data
• A login cookie keeps you signed in.
• Your browser remembers your cart, wishlist and whether you have seen the opening animation.
• Razorpay may set its own cookies to make payments and prevent fraud when you are on the checkout page.
We use no advertising or tracking cookies, so we do not show a cookie banner. If that changes, we will ask you first.

## How long we keep it
• Your account: until you delete it.
• Order records: as long as tax and consumer law asks us to.
• Complaints: until they are settled, and as long as we may need them to show how we handled them.

## Your choices
• See or correct your details in your profile.
• Delete your account from your profile. Your login, profile and photo go straight away.
• Ask for a copy, a correction or deletion, or withdraw your consent, on our complaints page. Choose "My personal data". If you withdraw consent, we may not be able to finish an open order.

## Children
This shop is for people aged 18 and over. We do not knowingly collect data from children. If a child has given us their data, tell us and we will delete it.

## Keeping it safe
Connections are encrypted, access to customer data is limited, and our admin area is protected. If a data breach affects you, we will tell you and the authorities as the law requires.

## Questions and complaints
${complaintLines()}`,
  },
};
