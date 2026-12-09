import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { AccountLink } from "@/components/account-link";
import { SearchBox } from "@/components/search-box";
import { api, siteStatus, type Category } from "@/lib/server-api";

export const metadata: Metadata = {
  title: { default: "RunnerMKT: sports apparel and equipment", template: "%s | RunnerMKT" },
  description: "Shop running, cycling and sports gear from independent sellers, all in one place.",
};
export const dynamic = "force-dynamic";

const VENDOR_URL = process.env.NEXT_PUBLIC_VENDOR_URL || "http://localhost:3101";
const LEVEL: Record<string, string> = { info: "bg-[#e8f4fb] text-[#005a8c]", warning: "bg-[#fff4dc] text-[#7a5200]", critical: "bg-red-50 text-red-800" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [status, cats] = await Promise.all([siteStatus(), api<{ data: Category[] }>("/categories").catch(() => null)]);
  const categories = cats?.data ?? [];
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        {status?.announcement && <p role="status" className={`px-4 py-2 text-center text-sm font-semibold ${LEVEL[status.announcement.level] ?? LEVEL.info}`}>{status.announcement.message}</p>}
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
            <Link href="/" className="shrink-0 text-xl font-extrabold tracking-tight text-[#007cc2]">RunnerMKT</Link>
            <SearchBox className="hidden flex-1 md:block md:max-w-xl" />
            <span className="flex-1 md:hidden" />
            <nav aria-label="Main" className="flex items-center gap-1">
              <Link href="/products" className="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-slate-100">Shop</Link>
              <AccountLink />
            </nav>
          </div>
          <div className="mx-auto px-4 pb-3 md:hidden"><SearchBox /></div>
          {categories.length > 0 && (
            <nav aria-label="Categories" className="border-t border-slate-100">
              <ul className="app-scroll mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-1.5 sm:px-6">
                {categories.map((c) => <li key={c.slug} className="shrink-0"><Link href={`/products?category=${c.slug}`} className="block rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-[#102331]">{c.name}</Link></li>)}
              </ul>
            </nav>
          )}
        </header>
        <main className="min-h-[70vh]">{children}</main>
        <footer className="mt-16 bg-[#102331] text-white/70">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
            <div><p className="text-lg font-extrabold text-white">RunnerMKT</p><p className="mt-2 max-w-xs text-sm">Sports apparel and equipment from independent sellers, with one cart and one checkout.</p></div>
            <div><p className="text-sm font-bold text-white">Shop</p><ul className="mt-3 space-y-2 text-sm">{categories.slice(0, 6).map((c) => <li key={c.slug}><Link href={`/products?category=${c.slug}`} className="hover:text-white">{c.name}</Link></li>)}<li><Link href="/products" className="hover:text-white">Everything</Link></li></ul></div>
            <div><p className="text-sm font-bold text-white">Sell and help</p><ul className="mt-3 space-y-2 text-sm"><li><a href={`${VENDOR_URL}/register`} className="hover:text-white">Sell on RunnerMKT</a></li><li><a href={VENDOR_URL} className="hover:text-white">Seller sign-in</a></li><li><Link href="/account" className="hover:text-white">My account</Link></li></ul></div>
          </div>
          <p className="border-t border-white/10 py-5 text-center text-xs">© {new Date().getFullYear()} RunnerMKT</p>
        </footer>
      </body>
    </html>
  );
}
