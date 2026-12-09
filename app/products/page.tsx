import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { api, type Category, type Listing } from "@/lib/server-api";

export const metadata: Metadata = { title: "Shop" };
type Params = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const SORTS = [["newest", "Newest"], ["price_asc", "Price: low to high"], ["price_desc", "Price: high to low"], ["name", "Name A to Z"]];

export default async function ProductsPage({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const f = { q: one(sp.q), category: one(sp.category), seller: one(sp.seller), sort: one(sp.sort) || "newest", min: one(sp.min), max: one(sp.max), inStock: one(sp.inStock), featured: one(sp.featured), page: one(sp.page) || "1" };
  const query = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => v && v !== "newest" && v !== "1" && query.set(k, v));
  const apiQuery = new URLSearchParams(query); apiQuery.set("sort", f.sort); apiQuery.set("page", f.page);
  const [list, cats] = await Promise.all([api<Listing>(`/products?${apiQuery}`), api<{ data: Category[] }>("/categories")]);
  const categories = cats?.data ?? [];
  const current = categories.find((c) => c.slug === f.category);
  const href = (patch: Record<string, string>) => {
    const next = new URLSearchParams(query);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    return `/products${next.toString() ? `?${next}` : ""}`;
  };
  const title = f.q ? `Results for “${f.q}”` : current ? current.name : f.featured ? "Featured" : "Everything";
  const page = list?.page ?? 1, pages = list?.pages ?? 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{list ? `${list.total} product${list.total === 1 ? "" : "s"}` : ""}</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside>
          <form action="/products" className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5">
            {f.q && <input type="hidden" name="q" value={f.q} />}
            {f.seller && <input type="hidden" name="seller" value={f.seller} />}
            {f.featured && <input type="hidden" name="featured" value="1" />}
            <fieldset>
              <legend className="text-sm font-bold">Category</legend>
              <ul className="mt-2 space-y-1 text-sm">
                <li><Link href={href({ category: "" })} className={`block rounded-lg px-2.5 py-1.5 ${!f.category ? "bg-[#e8f4fb] font-semibold text-[#007cc2]" : "hover:bg-slate-50"}`}>All</Link></li>
                {categories.map((c) => <li key={c.slug}><Link href={href({ category: c.slug })} className={`flex justify-between rounded-lg px-2.5 py-1.5 ${f.category === c.slug ? "bg-[#e8f4fb] font-semibold text-[#007cc2]" : "hover:bg-slate-50"}`}>{c.name}<span className="text-slate-400">{c.productCount}</span></Link></li>)}
              </ul>
              {f.category && <input type="hidden" name="category" value={f.category} />}
            </fieldset>
            <label className="block text-sm font-bold">Sort by
              <select name="sort" defaultValue={f.sort} className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-2 text-sm font-normal">{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            </label>
            <fieldset>
              <legend className="text-sm font-bold">Price</legend>
              <div className="mt-2 flex items-center gap-2"><input name="min" inputMode="numeric" defaultValue={f.min} placeholder="Min" aria-label="Minimum price" className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" /><span className="text-slate-400">–</span><input name="max" inputMode="numeric" defaultValue={f.max} placeholder="Max" aria-label="Maximum price" className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" /></div>
            </fieldset>
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="inStock" value="1" defaultChecked={!!f.inStock} className="size-4 accent-[#007cc2]" />In stock only</label>
            <button className="w-full rounded-xl bg-[#007cc2] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#006ba8]">Apply filters</button>
            {(f.q || f.category || f.min || f.max || f.inStock || f.seller || f.featured) && <Link href="/products" className="block text-center text-sm font-semibold text-[#007cc2] hover:underline">Clear all</Link>}
          </form>
        </aside>

        <div>
          {!list && <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">We couldn&apos;t load products right now. Please try again in a moment.</p>}
          {list && list.data.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <p className="font-semibold">Nothing matches that.</p><p className="mt-1 text-sm text-slate-500">Try fewer filters or a different word.</p>
              <Link href="/products" className="mt-4 inline-block text-sm font-semibold text-[#007cc2] hover:underline">See everything</Link>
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
  );
}
