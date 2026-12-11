import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/components/cart-provider";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { env } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl()),
  title: {
    default: `${env.storeName()} | Sarees, Jewellery, Home Décor and Handicrafts`,
    template: `%s | ${env.storeName()}`,
  },
  description:
    "Shop sarees, jewellery, cosmetics, cushion covers, blankets, crochet and handicrafts online. Secure payment, cash on delivery and fast shipping across India.",
  openGraph: { type: "website", siteName: env.storeName(), locale: "en_IN" },
};

export const viewport: Viewport = { themeColor: "#9c3448" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <CartProvider>
          <Header />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
          <Footer />
          <WhatsAppButton />
        </CartProvider>
      </body>
    </html>
  );
}
