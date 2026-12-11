"use client";

import { useState } from "react";
import { Tag, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import type { PricedCart } from "@/lib/api";
import { formatMoney } from "@/lib/format";

/** Enter a coupon code; the server prices it against the cart and says why if it can't be used. */
export function CouponBox({ priced }: { priced: PricedCart | null }) {
  const { coupon, setCoupon } = useCart();
  const [draft, setDraft] = useState("");
  const c = priced?.coupon;
  if (coupon && c && !c.error) {
    return (
      <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-[#bfe5cf] bg-[#eaf5ee] px-3 py-2.5 text-sm">
        <span className="flex min-w-0 items-center gap-2 font-semibold text-leaf-dark"><Tag className="size-4 shrink-0" /><span className="truncate">{c.code}: -{formatMoney(c.discountCents ?? 0, priced?.currency ?? "KES")}</span></span>
        <button type="button" aria-label="Remove coupon" onClick={() => setCoupon("")} className="shrink-0 text-slate-500 hover:text-slate-900"><X className="size-4" /></button>
      </div>
    );
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { setCoupon(draft.trim()); setDraft(""); } }} className="mt-4">
      <label className="text-sm font-semibold" htmlFor="coupon">Coupon code</label>
      <div className="mt-1 flex gap-2">
        <input id="coupon" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={40} autoCapitalize="characters" placeholder="Enter code" className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-sm uppercase outline-none focus:border-brand" />
        <button className="rounded-lg border border-slate-300 px-4 text-sm font-bold hover:bg-slate-50">Apply</button>
      </div>
      {coupon && c?.error && (
        <p role="alert" className="mt-2 text-sm text-red-600">{c.error} <button type="button" onClick={() => setCoupon("")} className="font-semibold underline">Remove</button></p>
      )}
    </form>
  );
}
