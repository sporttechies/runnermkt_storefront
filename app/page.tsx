import Link from "next/link";
import { ArrowRight, ShieldCheck, Store, Truck } from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { api, type Card, type Category } from "@/lib/server-api";
import { thumb } from "@/lib/format";

export default async function HomePage() {
  const [home, cats] = await Promise.all([api<{ featured: Card[]; newest: Card[] }>("/home"), api<{ data: Category[] }>("/categories")]);
  const featured = home?.featured ?? [], newest = home?.newest ?? [], categories = (cats?.data ?? []).filter((c) => c.productCount > 0);
  return (
    <>
      <section className="bg-[#102331] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d0ee27]">Sports apparel and equipment</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">Gear up from the sellers runners trust.</h1>
            <p className="mt-4 max-w-lg text-lg text-white/75">Shoes, kit and equipment from independent sellers, with one cart and one checkout.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/products" className="inline-flex items-center gap-2 rounded-xl bg-[#d0ee27] px-6 py-3.5 text-sm font-bold text-[#102331] transition hover:brightness-95">Shop now <ArrowRight className="size-4" /></Link>
              <Link href="/products?featured=1" className="inline-flex items-center rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold hover:bg-white/10">Featured picks</Link>
            </div>
          </div>
          <ul className="grid content-center gap-3 text-sm">
            {[[Store, "Independent sellers", "Every seller is checked before they can list a product."], [ShieldCheck, "Pay once, safely", "One checkout for items from different sellers."], [Truck, "Sent by the seller", "Each seller ships their own items, with tracking."]].map(([Icon, t, d]) => {
              const I = Icon as typeof Store;
              return <li key={t as string} className="flex gap-3 rounded-2xl bg-white/5 p-4"><I className="mt-0.5 size-5 shrink-0 text-[#d0ee27]" /><span><span className="block font-semibold">{t as string}</span><span className="text-white/65">{d as string}</span></span></li>;
            })}
          </ul>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 pt-12 sm:px-6">
        {categories.length > 0 && (
          <section aria-labelledby="cats">
            <h2 id="cats" className="text-2xl font-extrabold tracking-tight">Shop by category</h2>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/products?category=${c.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-[#102331]">
                    {c.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb(c.imageUrl, 500)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-70 transition duration-300 group-hover:scale-105 group-hover:opacity-90" />
                    )}
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-sm font-bold text-white">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {featured.length > 0 && (
          <section aria-labelledby="feat">
            <div className="flex items-end justify-between"><h2 id="feat" className="text-2xl font-extrabold tracking-tight">Featured</h2><Link href="/products?featured=1" className="text-sm font-semibold text-[#007cc2] hover:underline">See all</Link></div>
            <div className="mt-5"><ProductGrid items={featured} /></div>
          </section>
        )}

        <section aria-labelledby="new">
          <div className="flex items-end justify-between"><h2 id="new" className="text-2xl font-extrabold tracking-tight">New arrivals</h2><Link href="/products" className="text-sm font-semibold text-[#007cc2] hover:underline">See all</Link></div>
          {newest.length === 0 ? <p className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center text-slate-500">Products are on their way. Check back soon.</p> : <div className="mt-5"><ProductGrid items={newest} /></div>}
        </section>

        <section className="rounded-3xl bg-[#e8f4fb] p-8 sm:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight">Do you sell sports gear?</h2>
          <p className="mt-2 max-w-xl text-slate-600">Open your shop on RunnerMKT. We bring the customers and the checkout; you list your products and send your orders.</p>
          <a href={`${process.env.NEXT_PUBLIC_VENDOR_URL || "http://localhost:3101"}/register`} className="mt-5 inline-flex rounded-xl bg-[#007cc2] px-6 py-3 text-sm font-bold text-white hover:bg-[#006ba8]">Apply to sell</a>
        </section>
      </div>
    </>
  );
}
