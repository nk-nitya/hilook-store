import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { CartProvider } from "@/components/cart-provider";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { RevealObserver } from "@/components/motion/reveal-observer";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { WishlistProvider } from "@/components/wishlist-provider";
import { env } from "@/lib/env";
import "./globals.css";

const instrument = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-instrument",
});
// Sister face of Instrument Sans, used only for italic accent words in headings.
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-instrument-serif",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl()),
  title: {
    default: `${env.storeName()} | Sarees, Jewellery, Crochet, Purses and Handicrafts`,
    template: `%s | ${env.storeName()}`,
  },
  description:
    "Shop sarees, fashion jewellery, crochet, purses, accessories, home furnishing and handicrafts online. Secure payment, cash on delivery and shipping across India.",
  openGraph: { type: "website", siteName: env.storeName(), locale: "en_IN" },
};

export const viewport: Viewport = { themeColor: "#702d3b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${instrument.variable} ${instrumentSerif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col overflow-x-clip font-sans">
        <CartProvider>
          <WishlistProvider>
            <Header />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>
            <Footer />
            <WhatsAppButton />
            <RevealObserver />
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
