"use client";

import { useRouter, useSearchParams } from "next/navigation";

const SORTS = [["newest", "Newest"], ["price_asc", "Price: low to high"], ["price_desc", "Price: high to low"], ["name", "Name: A to Z"]];

export function SortSelect() {
  const router = useRouter();
  const sp = useSearchParams();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-slate-500 sm:inline">Sort by:</span>
      <select value={sp.get("sort") || "newest"} onChange={(e) => { const n = new URLSearchParams(sp.toString()); n.set("sort", e.target.value); n.delete("page"); router.push(`/products?${n}`); }} className="h-10 rounded-lg border border-slate-200 bg-white px-3 font-medium outline-none focus:border-brand">
        {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
}
