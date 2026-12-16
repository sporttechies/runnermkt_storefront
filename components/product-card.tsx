import Link from "next/link";
import { OfficialBadge, VerifiedTick } from "@/components/official-badge";
import { Flame, Plus } from "lucide-react";
import type { Card } from "@/lib/server-api";
import { formatMoney, thumb } from "@/lib/format";
import { QuickAdd } from "@/components/quick-add";
import { WishHeart } from "@/components/wish-heart";
import { Stars } from "@/components/stars";

export const discountOf = (p: Card) => (p.compareAtCents && p.priceFromCents && p.compareAtCents > p.priceFromCents ? Math.round((1 - p.priceFromCents / p.compareAtCents) * 100) : 0);

export function ProductCard({ p, className = "" }: { p: Card; className?: string }) {
  const off = discountOf(p);
  const range = p.priceToCents != null && p.priceFromCents != null && p.priceToCents > p.priceFromCents;
  return (
    <article className={`group relative flex flex-col overflow-hidden rounded-lg border border-transparent bg-white shadow-[0_1px_3px_rgba(0,0,0,.08)] transition hover:shadow-lg ${className}`}>
      <Link href={`/products/${p.slug}`} className="flex flex-1 flex-col outline-none focus-visible:ring-4 focus-visible:ring-brand/25">
        <span className="relative block aspect-square overflow-hidden bg-white">
          {p.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb(p.imageUrl, 500)} alt={p.name} loading="lazy" className={`absolute inset-0 size-full object-contain p-2 transition duration-300 ${p.hoverImageUrl ? "group-hover:opacity-0" : "group-hover:scale-105"}`} />
          )}
          {p.hoverImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb(p.hoverImageUrl, 500)} alt="" loading="lazy" className="absolute inset-0 size-full object-contain p-2 opacity-0 transition duration-300 group-hover:opacity-100" />
          )}
          {p.featured && p.inStock && <span className="absolute left-0 top-2 rounded-r bg-brand px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">Top pick</span>}
          {!p.inStock && <span className="absolute inset-0 grid place-items-center bg-white/70 text-sm font-bold text-slate-700">Sold out</span>}
        </span>
        <span className="flex flex-1 flex-col gap-1 px-3 pb-3 pt-2.5">
          <span className="line-clamp-2 min-h-[2.5rem] text-[15px] leading-5 text-slate-800">{p.name}</span>
          {p.ratingCount > 0 && p.ratingAvg != null && <span className="flex items-center gap-1 text-xs text-slate-500"><Stars value={p.ratingAvg} size="size-3.5" />({p.ratingCount})</span>}
          {p.priceFromCents != null && (
            <span className="mt-1 text-lg font-bold leading-6 text-slate-950">{range && <span className="mr-1 text-sm font-medium text-slate-500">From</span>}{formatMoney(p.priceFromCents, p.currency)}</span>
          )}
          <span className="flex min-h-6 items-center gap-1.5 text-xs">
            {off > 0 && <><span className="text-slate-400 line-through">{formatMoney(p.compareAtCents!, p.currency)}</span><span className="rounded bg-[#e5f5ec] px-1.5 py-0.5 font-bold text-leaf-dark">-{off}%</span></>}
          </span>
          <span className="min-h-5 text-xs">{p.inStock && p.lowStock && <span className="inline-flex items-center gap-1 font-medium text-[#b45309]"><Flame className="size-3.5 text-orange-500" />Low stock</span>}</span>
          <span className="mt-auto flex max-w-[calc(100%-3rem)] flex-wrap items-center gap-1"><span className="inline-flex w-fit max-w-full items-center gap-1 rounded bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600"><span className="truncate">{p.seller.name}</span>{p.seller.verified && <VerifiedTick />}</span>{p.seller.official && <OfficialBadge />}</span>
        </span>
      </Link>
      <WishHeart productId={p.id} name={p.name} />
      {p.inStock && p.quickVariantId && <QuickAdd variantId={p.quickVariantId} name={p.name} />}
      {p.inStock && !p.quickVariantId && (
        <Link href={`/products/${p.slug}`} aria-label={`Choose options for ${p.name}`} className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-slate-900 text-white shadow transition hover:bg-brand">
          <Plus className="size-5" />
        </Link>
      )}
    </article>
  );
}

export function ProductGrid({ items }: { items: Card[] }) {
  return <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 xl:grid-cols-4">{items.map((p) => <li key={p.id} className="flex"><ProductCard p={p} className="w-full" /></li>)}</ul>;
}
