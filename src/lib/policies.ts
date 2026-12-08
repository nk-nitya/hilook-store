// Edit the text below to match how your business works.
// Razorpay asks for these pages before approving your account.
// Replace every [square bracket] with your real details.

export const POLICIES: Record<string, { title: string; body: string }> = {
  contact: {
    title: "Contact us",
    body: `We are happy to help with orders, sizes, delivery and returns.

Email: [your email]
Phone / WhatsApp: [your number]
Hours: Monday to Saturday, 10 AM to 6 PM IST

Registered business name: [legal business name]
Address: [full business address]`,
  },
  shipping: {
    title: "Shipping policy",
    body: `We ship across India through trusted courier partners.

• Orders are packed and handed to the courier within 1 to 3 working days.
• Delivery usually takes 3 to 7 working days after dispatch, depending on your pincode.
• Shipping charges, if any, are shown at checkout before you pay.
• You will receive a tracking number once your order ships. You can also see it under My orders.`,
  },
  refunds: {
    title: "Returns, cancellations and refunds",
    body: `• You can cancel an order before it ships by contacting us.
• If an item arrives damaged or is not what you ordered, tell us within 48 hours of delivery with photos, and we will replace it or refund you.
• For hygiene reasons, cosmetics and worn jewellery cannot be returned unless damaged.
• Refunds for online payments go back to the original payment method within 5 to 7 working days after we approve them.
• For cash on delivery orders, refunds are made by bank transfer or UPI.`,
  },
  terms: {
    title: "Terms and conditions",
    body: `By using this website and placing an order, you agree to these terms.

• Prices are in Indian Rupees and include applicable taxes unless stated otherwise.
• Product colours may vary slightly from photos because of screen settings and handmade variation.
• We may cancel an order if an item is out of stock or the price was shown wrongly, and will refund any payment in full.
• These terms are governed by the laws of India. Disputes are subject to the courts of [your city].`,
  },
  privacy: {
    title: "Privacy policy",
    body: `We collect only what we need to deliver your order: your name, email, phone number and address.

• Payments are processed by Razorpay. We never see or store your card or UPI details.
• We share your name, phone and address with our courier partner (Shiprocket) only to deliver your order.
• We do not sell your information.
• To see or delete your data, contact us at [your email].`,
  },
};
