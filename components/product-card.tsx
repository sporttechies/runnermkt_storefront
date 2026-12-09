import Link from "next/link";
import type { Card } from "@/lib/server-api";
import { formatMoney, thumb } from "@/lib/format";

export function ProductCard({ p }: { p: Card }) {
  const sale = p.compareAtCents && p.priceFromCents && p.compareAtCents > p.priceFromCents;
  return (
    <Link href={`/products/${p.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-[#007cc2]/40 hover:shadow-md">
      <span className="relative block aspect-square overflow-hidden bg-slate-100">
        {p.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb(p.imageUrl, 600)} alt={p.name} loading="lazy" className={`absolute inset-0 size-full object-cover transition duration-300 ${p.hoverImageUrl ? "group-hover:opacity-0" : "group-hover:scale-105"}`} />
        )}
        {p.hoverImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb(p.hoverImageUrl, 600)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-0 transition duration-300 group-hover:opacity-100" />
        )}
        {sale && <span className="absolute left-2.5 top-2.5 rounded-full bg-[#d0ee27] px-2.5 py-1 text-[11px] font-bold text-[#102331]">Sale</span>}
        {!p.inStock && <span className="absolute right-2.5 top-2.5 rounded-full bg-[#102331]/85 px-2.5 py-1 text-[11px] font-semibold text-white">Sold out</span>}
      </span>
      <span className="flex flex-1 flex-col gap-1 p-4">
        <span className="text-xs font-medium text-slate-500">{p.brand || p.seller.name}</span>
        <span className="line-clamp-2 font-semibold leading-snug">{p.name}</span>
        <span className="mt-auto pt-2 text-sm">
          {p.priceFromCents != null && <><span className="font-bold text-[#102331]">{formatMoney(p.priceFromCents, p.currency)}</span>{sale && <span className="ml-2 text-xs text-slate-400 line-through">{formatMoney(p.compareAtCents!, p.currency)}</span>}</>}
        </span>
      </span>
    </Link>
  );
}

export function ProductGrid({ items }: { items: Card[] }) {
  return <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">{items.map((p) => <li key={p.id}><ProductCard p={p} /></li>)}</ul>;
}
