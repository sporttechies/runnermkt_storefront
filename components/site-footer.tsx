import Link from "next/link";
import { Headphones, ShieldCheck, Store, Truck } from "lucide-react";

type Cat = { slug: string; name: string };

export function SiteFooter({ categories, vendorUrl }: { categories: Cat[]; vendorUrl: string }) {
  const col = "text-sm text-white/70 hover:text-white";
  return (
    <footer className="mt-12 print:hidden">
      <div className="border-y border-slate-200 bg-white">
        <ul className="mx-auto grid max-w-[1280px] grid-cols-2 gap-4 px-4 py-6 sm:px-6 md:grid-cols-4">
          {[[Store, "Independent sellers", "Every seller is checked first"], [ShieldCheck, "One safe checkout", "Items from many sellers, one payment"], [Truck, "Delivered by RunnerMKT", "Iten delivery points or free pickup"], [Headphones, "We're here to help", "Questions about an order? Ask us"]].map(([Icon, t, d]) => {
            const I = Icon as typeof Store;
            return <li key={t as string} className="flex items-center gap-3"><I className="size-8 shrink-0 text-brand" /><span className="text-sm"><span className="block font-bold">{t as string}</span><span className="text-slate-500">{d as string}</span></span></li>;
          })}
        </ul>
      </div>
      <div className="bg-[#232326] text-white">
        <div className="mx-auto grid max-w-[1280px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
          <div>
            <span className="inline-block rounded-lg bg-white p-2">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo.png" alt="RunnerMKT" className="h-8 w-auto" /></span>
            <p className="mt-4 max-w-xs text-sm text-white/70">Sports apparel and equipment from independent sellers, with one cart and one checkout.</p>
          </div>
          <div><p className="text-sm font-bold uppercase tracking-wide">Shop</p><ul className="mt-3 space-y-2.5"><li><Link className={col} href="/products">All products</Link></li><li><Link className={col} href="/products?onSale=1">Deals</Link></li>{categories.slice(0, 5).map((c) => <li key={c.slug}><Link className={col} href={`/products?category=${c.slug}`}>{c.name}</Link></li>)}</ul></div>
          <div><p className="text-sm font-bold uppercase tracking-wide">Your account</p><ul className="mt-3 space-y-2.5"><li><Link className={col} href="/login">Sign in</Link></li><li><Link className={col} href="/register">Create an account</Link></li><li><Link className={col} href="/account">My account</Link></li><li><Link className={col} href="/track">Track an order</Link></li><li><Link className={col} href="/wishlist">Wishlist</Link></li><li><Link className={col} href="/cart">Cart</Link></li></ul></div>
          <div><p className="text-sm font-bold uppercase tracking-wide">Make money with us</p><ul className="mt-3 space-y-2.5"><li><a className={col} href={`${vendorUrl}/register`}>Sell on RunnerMKT</a></li><li><a className={col} href={vendorUrl}>Seller sign-in</a></li></ul></div>
        </div>
        <p className="border-t border-white/10 py-4 text-center text-xs text-white/60">© {new Date().getFullYear()} RunnerMKT. All rights reserved.</p>
      </div>
    </footer>
  );
}
