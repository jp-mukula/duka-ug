import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { shop, siteUrl } from "@/lib/config";

// No web font: we use the font already on the customer's phone.
// That saves mobile data, which is expensive in Uganda.

// The text Google and WhatsApp show when someone shares your link.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${shop.name}: ${shop.tagline}`, template: `%s | ${shop.name}` },
  description:
    "Online shop in Uganda. Phones, electronics, fashion, home and groceries. Pay cash or Mobile Money on delivery.",
};

// Colours the phone's browser bar to match the shop.
export const viewport: Viewport = {
  themeColor: "#047857",
};

// The layout wraps every page: header on top, footer at the bottom.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-gray-100 text-gray-900">
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-4">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
