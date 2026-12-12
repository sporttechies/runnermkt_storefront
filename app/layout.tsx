import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartProvider } from "@/lib/cart";
import { WishlistProvider } from "@/lib/wishlist";
import { api, siteStatus, type Category } from "@/lib/server-api";

export const metadata: Metadata = {
  title: { default: "RunnerMKT: sports apparel and equipment", template: "%s | RunnerMKT" },
  description: "Shop running, cycling and sports gear from independent sellers, all in one place.",
};
export const dynamic = "force-dynamic";

const VENDOR_URL = process.env.NEXT_PUBLIC_VENDOR_URL || "http://localhost:3101";
const LEVEL: Record<string, string> = { info: "bg-[#1c1c1e] text-white", warning: "bg-[#fff4dc] text-[#7a5200]", critical: "bg-brand text-white" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [status, cats] = await Promise.all([siteStatus(), api<{ data: Category[] }>("/categories").catch(() => null)]);
  const categories = (cats?.data ?? []).map((c) => ({ slug: c.slug, name: c.name }));
  return (
    <html lang="en">
      <body id="top" className="font-sans antialiased">
        {status?.announcement && <p role="status" className={`px-4 py-2 text-center text-sm font-semibold ${LEVEL[status.announcement.level] ?? LEVEL.info}`}>{status.announcement.message}</p>}
        <CartProvider><WishlistProvider>
          <SiteHeader categories={categories} vendorUrl={VENDOR_URL} />
          <main className="min-h-[70vh]">{children}</main>
          <SiteFooter categories={categories} vendorUrl={VENDOR_URL} />
        </WishlistProvider></CartProvider>
      </body>
    </html>
  );
}
