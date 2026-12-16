import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { FilterDrawer } from "@/components/filter-drawer";
import { SortSelect } from "@/components/sort-select";
import { Suspense } from "react";
import { api, type Brand, type Category, type Listing } from "@/lib/server-api";

export const metadata: Metadata = { title: "Shop" };
type Params = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ProductsPage({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const f = { q: one(sp.q), category: one(sp.category), brand: one(sp.brand), seller: one(sp.seller), sort: one(sp.sort) || "newest", min: one(sp.min), max: one(sp.max), inStock: one(sp.inStock), featured: one(sp.featured), onSale: one(sp.onSale), page: one(sp.page) || "1" };
  const query = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => v && v !== "newest" && v !== "1" && query.set(k, v));
  const apiQuery = new URLSearchParams(query); apiQuery.set("sort", f.sort); apiQuery.set("page", f.page);
  const [list, cats, brandRes] = await Promise.all([api<Listing>(`/products?${apiQuery}`), api<{ data: Category[] }>("/categories"), f.brand ? api<{ data: Brand[] }>("/brands") : Promise.resolve(null)]);
  const brandName = brandRes?.data.find((b) => b.slug === f.brand)?.name;
  const categories = cats?.data ?? [];
  const current = categories.find((c) => c.slug === f.category);
  const href = (patch: Record<string, string>) => {
    const next = new URLSearchParams(query);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    return `/products${next.toString() ? `?${next}` : ""}`;
  };
  const title = f.q ? `Results for “${f.q}”` : brandName ? brandName : current ? current.name : f.featured ? "Top picks" : f.onSale ? "Deals" : "All products";
  const page = list?.page ?? 1, pages = list?.pages ?? 1;

  return (
    <div className="mx-auto max-w-[1280px] px-3 py-4 sm:px-6 sm:py-5">
      <div className="grid gap-4 lg:grid-cols-[250px_1fr]">
        <FilterDrawer activeCount={[f.category, f.brand, f.min, f.max, f.inStock, f.onSale].filter(Boolean).length}>
          <form action="/products" className="space-y-5 rounded-xl bg-white p-5">
            {f.q && <input type="hidden" name="q" value={f.q} />}
            {f.seller && <input type="hidden" name="seller" value={f.seller} />}
            {f.featured && <input type="hidden" name="featured" value="1" />}
                        {f.sort !== "newest" && <input type="hidden" name="sort" value={f.sort} />}
            <fieldset>
              <legend className="text-sm font-bold">Category</legend>
              <ul className="mt-2 space-y-1 text-sm">
                <li><Link href={href({ category: "" })} className={`block rounded-lg px-2.5 py-1.5 ${!f.category ? "bg-[#fdecec] font-semibold text-[#e4222a]" : "hover:bg-slate-50"}`}>All</Link></li>
                {categories.map((c) => <li key={c.slug}><Link href={href({ category: c.slug })} className={`flex justify-between rounded-lg px-2.5 py-1.5 ${f.category === c.slug ? "bg-[#fdecec] font-semibold text-[#e4222a]" : "hover:bg-slate-50"}`}>{c.name}<span className="text-slate-400">{c.productCount}</span></Link></li>)}
              </ul>
              {f.category && <input type="hidden" name="category" value={f.category} />}
              {f.brand && <input type="hidden" name="brand" value={f.brand} />}
            </fieldset>
            <fieldset>
              <legend className="text-sm font-bold">Price</legend>
              <div className="mt-2 flex items-center gap-2"><input name="min" inputMode="numeric" defaultValue={f.min} placeholder="Min" aria-label="Minimum price" className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" /><span className="text-slate-400">–</span><input name="max" inputMode="numeric" defaultValue={f.max} placeholder="Max" aria-label="Maximum price" className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" /></div>
            </fieldset>
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="onSale" value="1" defaultChecked={!!f.onSale} className="size-4 accent-[#e4222a]" />On sale only</label>
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="inStock" value="1" defaultChecked={!!f.inStock} className="size-4 accent-[#e4222a]" />In stock only</label>
            <button className="w-full rounded-xl bg-[#e4222a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bd1a21]">Apply filters</button>
            {(f.q || f.category || f.brand || f.min || f.max || f.inStock || f.seller || f.featured || f.onSale) && <Link href="/products" className="block text-center text-sm font-semibold text-[#e4222a] hover:underline">Clear all</Link>}
          </form>
        </FilterDrawer>

        <div className="rounded-xl bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{title} <span className="text-sm font-normal text-slate-500">({list ? `${list.total} product${list.total === 1 ? "" : "s"} found` : "…"})</span></h1>
            <Suspense><SortSelect /></Suspense>
          </div>
          <div className="p-2.5 sm:p-4">
          {!list && <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">We couldn&apos;t load products right now. Please try again in a moment.</p>}
          {list && list.data.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <p className="font-semibold">Nothing matches that.</p><p className="mt-1 text-sm text-slate-500">Try fewer filters or a different word.</p>
              <Link href="/products" className="mt-4 inline-block text-sm font-semibold text-[#e4222a] hover:underline">See everything</Link>
            </div>
          )}
          {list && list.data.length > 0 && <ProductGrid items={list.data} />}
          {pages > 1 && (
            <nav aria-label="Pages" className="mt-8 flex items-center justify-between text-sm">
              <span className="text-slate-500">Page {page} of {pages}</span>
              <span className="flex gap-2">
                {page > 1 ? <Link href={href({ page: String(page - 1) })} aria-label="Previous page" className="rounded-lg border border-slate-200 bg-white p-2 hover:bg-slate-50"><ChevronLeft className="size-4" /></Link> : <span className="rounded-lg border border-slate-100 p-2 text-slate-300"><ChevronLeft className="size-4" /></span>}
                {page < pages ? <Link href={href({ page: String(page + 1) })} aria-label="Next page" className="rounded-lg border border-slate-200 bg-white p-2 hover:bg-slate-50"><ChevronRight className="size-4" /></Link> : <span className="rounded-lg border border-slate-100 p-2 text-slate-300"><ChevronRight className="size-4" /></span>}
              </span>
            </nav>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
