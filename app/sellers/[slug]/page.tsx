import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { api, type Listing, type SellerPage } from "@/lib/server-api";
import { OfficialBadge, VerifiedBadge } from "@/components/official-badge";
import { fit } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = (await api<{ data: SellerPage }>(`/sellers/${encodeURIComponent((await params).slug)}`))?.data;
  return { title: s ? s.name : "Seller not found", description: s?.description?.slice(0, 155) };
}

export default async function SellerStore({ params }: Props) {
  const slug = (await params).slug;
  const [res, list] = await Promise.all([api<{ data: SellerPage }>(`/sellers/${encodeURIComponent(slug)}`), api<Listing>(`/products?seller=${encodeURIComponent(slug)}&limit=60`)]);
  if (!res) notFound();
  const s = res.data;
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center gap-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        {s.logoUrl
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={fit(s.logoUrl, 200)} alt="" className="size-20 rounded-2xl object-cover" />
          : <span className="grid size-20 place-items-center rounded-2xl bg-[#fdecec] text-3xl font-extrabold text-[#e4222a]">{s.name[0]}</span>}
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold tracking-tight">{s.name}</h1>
          {(s.official || s.verified) && <div className="mt-2 flex flex-wrap gap-2">{s.official && <OfficialBadge size="lg" label="Official store · verified by RunnerMKT" />}{s.verified && !s.official && <VerifiedBadge size="lg" />}</div>}
          {(s.city || s.country) && <p className="mt-1 flex items-center gap-1 text-sm text-slate-500"><MapPin className="size-4" />{[s.city, s.country].filter(Boolean).join(", ")}</p>}
          {s.description && <p className="mt-3 max-w-2xl whitespace-pre-wrap text-slate-600">{s.description}</p>}
        </div>
      </header>
      <h2 className="mb-5 mt-10 text-2xl font-extrabold tracking-tight">Products {list && <span className="text-base font-medium text-slate-400">({list.total})</span>}</h2>
      {list && list.data.length > 0 ? <ProductGrid items={list.data} /> : <p className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center text-slate-500">This seller has no products in the store right now. <Link href="/products" className="font-semibold text-[#e4222a] hover:underline">Browse everything</Link></p>}
    </div>
  );
}
