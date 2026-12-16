import Link from "next/link";
import { OfficialBadge, SellerName } from "@/components/official-badge";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { Gallery } from "@/components/gallery";
import { ProductReviews } from "@/components/product-reviews";
import { WishHeart } from "@/components/wish-heart";
import { Stars } from "@/components/stars";
import { ProductBuy } from "@/components/product-buy";
import { ProductGrid } from "@/components/product-card";
import { api, type ProductDetail } from "@/lib/server-api";
import { fit } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };
const load = (slug: string) => api<{ data: ProductDetail }>(`/products/${encodeURIComponent(slug)}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = (await load((await params).slug))?.data;
  if (!p) return { title: "Product not found" };
  return { title: p.name, description: p.summary || p.description?.slice(0, 155) || undefined, openGraph: { title: p.name, images: p.imageUrl ? [fit(p.imageUrl, 900)] : undefined } };
}

export default async function ProductPage({ params }: Props) {
  const res = await load((await params).slug);
  if (!res) notFound();
  const p = res.data;
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
        <Link href="/products" className="hover:text-[#e4222a]">Shop</Link>
        {p.category && <> / <Link href={`/products?category=${p.category.slug}`} className="hover:text-[#e4222a]">{p.category.name}</Link></>}
      </nav>
      <div className="grid gap-10 lg:grid-cols-2">
        <Gallery images={p.images} name={p.name} />
        <div className="space-y-6">
          <div>
            {p.brand && <p className="text-sm font-semibold text-slate-500">{p.brand}</p>}
            <h1 className="mt-1 text-3xl font-extrabold leading-tight tracking-tight">{p.name}</h1>
            {p.rating.count > 0 && p.rating.avg != null && (
              <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-brand"><Stars value={p.rating.avg} /><span className="font-semibold">{p.rating.avg.toFixed(1)}</span><span>({p.rating.count} review{p.rating.count === 1 ? "" : "s"})</span></a>
            )}
            {p.summary && <p className="mt-2 text-slate-600">{p.summary}</p>}
          </div>
          <ProductBuy key={p.id} options={p.variants} currency={p.currency} name={p.name} />
          <WishHeart productId={p.id} name={p.name} variant="button" />
          <Link href={`/sellers/${p.seller.slug}`} className="flex items-center gap-3 rounded-xl bg-white p-4 transition hover:border-[#e4222a]/40">
            {p.seller.logoUrl
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={fit(p.seller.logoUrl, 120)} alt="" className="size-12 rounded-xl object-cover" />
              : <span className="grid size-12 place-items-center rounded-xl bg-[#fdecec] font-bold text-[#e4222a]">{p.seller.name[0]}</span>}
            <span className="min-w-0"><span className="block text-xs text-slate-500">Sold and sent by</span><span className="flex flex-wrap items-center gap-2 font-semibold"><SellerName seller={p.seller} />{p.seller.official && <OfficialBadge />}</span>
              {(p.seller.city || p.seller.country) && <span className="flex items-center gap-1 text-xs text-slate-500"><MapPin className="size-3" />{[p.seller.city, p.seller.country].filter(Boolean).join(", ")}</span>}</span>
          </Link>
          {p.description && <section><h2 className="font-bold">About this product</h2><p className="mt-2 whitespace-pre-wrap text-slate-700">{p.description}</p></section>}
          {p.tags.length > 0 && <ul className="flex flex-wrap gap-2">{p.tags.map((t) => <li key={t}><Link href={`/products?q=${encodeURIComponent(t)}`} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200">{t}</Link></li>)}</ul>}
        </div>
      </div>
      <ProductReviews slug={p.slug} rating={p.rating} initial={p.reviews} />
      {p.related.length > 0 && <section className="mt-16"><h2 className="text-2xl font-extrabold tracking-tight">You might also like</h2><div className="mt-5"><ProductGrid items={p.related} /></div></section>}
    </div>
  );
}
