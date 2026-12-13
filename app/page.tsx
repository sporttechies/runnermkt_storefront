import { BeadBand, FRANCE_BEADS, KENYA_BEADS, beadTile } from "@/lib/beads";
import { StoreSEOText } from "@/components/seo-text";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero, type Slide } from "@/components/hero";
import { Rail } from "@/components/rail";
import { Scroller } from "@/components/scroller";
import { categoryIcon } from "@/lib/category-icon";
import { discountOf } from "@/components/product-card";
import { api, type Brand, type Card, type Category, type Listing } from "@/lib/server-api";
import { thumb } from "@/lib/format";

const VENDOR_URL = process.env.NEXT_PUBLIC_VENDOR_URL || "http://localhost:3101";

export default async function HomePage() {
  const [home, cats, deals, brandRes] = await Promise.all([
    api<{ featured: Card[]; newest: Card[] }>("/home"),
    api<{ data: Category[] }>("/categories"),
    api<Listing>("/products?onSale=1&limit=16"),
    api<{ data: Brand[] }>("/brands"),
  ]);
  const brands = brandRes?.data ?? [];
  const featured = home?.featured ?? [], newest = home?.newest ?? [], onSale = deals?.data ?? [];
  const categories = (cats?.data ?? []).filter((c) => c.productCount > 0);
  const rows = await Promise.all(categories.slice(0, 4).map(async (c) => ({ c, items: (await api<Listing>(`/products?category=${c.slug}&limit=12`))?.data ?? [] })));

  const best = onSale.reduce((m, p) => Math.max(m, discountOf(p)), 0);
  const lead = featured[0] ?? newest[0];
  const slides: Slide[] = [
    { eyebrow: "Welcome to RunnerMKT", title: "Gear up for your next run", text: "Sports apparel and equipment from independent sellers, with one cart and one checkout.", cta: "Shop now", href: "/products", bg: "bg-gradient-to-br from-[#1c1c1e] to-[#3a3a3e]", image: lead?.imageUrl ? thumb(lead.imageUrl, 600) : null },
    ...(onSale.length ? [{ eyebrow: "Deals", title: best >= 5 ? `Save up to ${best}%` : "Deals on sports gear", text: "Marked-down kit and equipment while it lasts.", cta: "See the deals", href: "/products?onSale=1", bg: "bg-gradient-to-br from-brand to-[#a8151c]", image: onSale[0].imageUrl ? thumb(onSale[0].imageUrl, 600) : null } as Slide] : []),
    ...(newest.length ? [{ eyebrow: "Just in", title: "New arrivals", text: "The latest products from our sellers.", cta: "See what's new", href: "/products", bg: "bg-gradient-to-br from-leaf to-[#0b5e2d]", image: newest[0].imageUrl ? thumb(newest[0].imageUrl, 600) : null } as Slide] : []),
    { eyebrow: "For sellers", title: "Sell your gear here", text: "Open your shop on RunnerMKT and reach new customers.", cta: "Become a seller", href: `${VENDOR_URL}/register`, external: true, bg: "bg-gradient-to-br from-[#2a2a2d] to-brand" },
  ];

  return (
    <div className="mx-auto max-w-[1280px] space-y-4 px-3 py-4 sm:space-y-5 sm:px-6 sm:py-5">
      <Hero slides={slides} />

      {categories.length > 0 && (
        <section aria-label="Shop by category" className="rounded-xl bg-white px-3 py-5 sm:px-5">
          <Scroller className="gap-4 sm:gap-6" step={0.7}>
            {categories.map((c) => { const I = categoryIcon(c.name); return (
              <Link key={c.slug} href={`/products?category=${c.slug}`} className="group flex w-24 shrink-0 snap-start flex-col items-center gap-2 text-center sm:w-32">
                <span className="grid size-20 place-items-center overflow-hidden rounded-full border-2 border-slate-200 bg-slate-50 transition group-hover:border-brand sm:size-28">
                  {c.imageUrl
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={thumb(c.imageUrl, 240)} alt="" loading="lazy" className="size-full object-cover" />
                    : <I className="size-9 text-slate-400 group-hover:text-brand" />}
                </span>
                <span className="text-sm font-semibold leading-tight">{c.name}</span>
              </Link>); })}
          </Scroller>
        </section>
      )}

      {brands.length > 0 && (
        <section aria-label="Shop by brand" className="rounded-xl bg-white px-3 py-5 sm:px-5">
          <h2 className="mb-3 text-lg font-extrabold sm:text-xl">Shop by brand</h2>
          <Scroller className="gap-4 sm:gap-6" step={0.7}>
            {brands.map((b) => (
              <Link key={b.slug} href={`/products?brand=${b.slug}`} className="group flex w-24 shrink-0 snap-start flex-col items-center gap-2 text-center sm:w-32">
                <span className="grid size-20 place-items-center overflow-hidden rounded-full border-2 border-slate-200 bg-white transition group-hover:border-brand sm:size-28">
                  {b.imageUrl
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={thumb(b.imageUrl, 240)} alt="" loading="lazy" className="size-full object-contain p-2" />
                    : <span className="text-3xl font-extrabold text-slate-300 group-hover:text-brand">{b.name.charAt(0).toUpperCase()}</span>}
                </span>
                <span className="text-sm font-semibold leading-tight">{b.name}</span>
              </Link>
            ))}
          </Scroller>
        </section>
      )}

      <section className="relative overflow-hidden rounded-xl bg-[#14141a] text-white">
        <div aria-hidden className="absolute inset-0 opacity-[0.22]" style={{ backgroundImage: beadTile(KENYA_BEADS, 1), backgroundSize: "88px 88px" }} />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_90%_at_0%_0%,rgba(228,34,42,0.6),transparent),radial-gradient(60%_90%_at_100%_100%,rgba(18,161,80,0.55),transparent)]" />
        <BeadBand className="relative block" />
        <div className="relative flex flex-col items-start justify-between gap-6 px-5 py-6 sm:flex-row sm:items-center sm:px-8 sm:py-8">
          <div className="max-w-xl">
            <span className="text-xs font-bold uppercase tracking-widest text-white/80">Made just for you</span>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Want something made just for you?</h2>
            <p className="mt-2 text-sm text-white/90">Custom beaded bracelets and curios: your flag, your colours, your name. Describe it in any language and we will handle the rest.</p>
            <Link href="/custom" className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#e4222a] shadow transition hover:bg-slate-100">Request a custom curio</Link>
          </div>
          <div className="relative hidden h-36 w-72 shrink-0 sm:block" aria-hidden>
            {/* eslint-disable @next/next/no-img-element */}
            <img src="/curio-1.jpg" alt="" className="absolute left-0 top-0 size-32 -rotate-6 rounded-2xl border-4 border-white object-cover shadow-2xl" />
            <img src="/curio-2.jpg" alt="" className="absolute right-0 top-3 size-32 rotate-6 rounded-2xl border-4 border-white object-cover shadow-2xl" />
            {/* eslint-enable @next/next/no-img-element */}
          </div>
        </div>
        <BeadBand rows={FRANCE_BEADS} className="relative block" />
      </section>

      <Rail title="Top picks" note="Chosen by our team" href="/products?featured=1" items={featured} theme="warm" />
      <Rail title="Deals" note="Marked down right now" href="/products?onSale=1" items={onSale} theme="red" />
      <Rail title="New arrivals" href="/products" items={newest} theme="green" />

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/products" className="group relative flex min-h-48 items-center overflow-hidden rounded-xl bg-[#1c1c1e] p-6 text-white sm:p-8">
          <div className="relative z-[1] max-w-[60%]"><p className="text-xs font-bold uppercase tracking-widest text-white/60">Everything in one place</p><h3 className="mt-1 text-2xl font-extrabold sm:text-3xl">Browse all products</h3><span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-900">Shop now <ArrowRight className="size-4" /></span></div>
          {lead?.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb(lead.imageUrl, 400)} alt="" className="absolute -right-4 top-1/2 size-48 -translate-y-1/2 rotate-6 rounded-2xl bg-white object-contain p-2 transition group-hover:rotate-3 sm:size-56" />
          )}
        </Link>
        <a href={`${VENDOR_URL}/register`} className="group relative flex min-h-48 items-center overflow-hidden rounded-xl bg-leaf p-6 text-white sm:p-8">
          <div className="relative z-[1] max-w-[70%]"><p className="text-xs font-bold uppercase tracking-widest text-white/70">For sellers</p><h3 className="mt-1 text-2xl font-extrabold sm:text-3xl">Open your shop on RunnerMKT</h3><span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-900">Apply to sell <ArrowRight className="size-4" /></span></div>
          <span aria-hidden className="absolute -right-8 -top-8 size-56 rounded-full bg-white/10" /><span aria-hidden className="absolute -bottom-12 right-10 size-40 rounded-full bg-white/10" />
        </a>
      </div>

      {rows.map(({ c, items }, n) => <Rail key={c.slug} title={c.name} href={`/products?category=${c.slug}`} items={items} theme={n % 2 ? "warm" : "white"} />)}
      <StoreSEOText />
    </div>
  );
}
