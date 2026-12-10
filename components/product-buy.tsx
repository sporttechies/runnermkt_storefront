"use client";

import { useState } from "react";
import type { Option } from "@/lib/server-api";
import { formatMoney } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { Minus, Plus, ShoppingCart } from "lucide-react";

/** Option picker with live price and availability. The cart arrives in the next update. */
export function ProductBuy({ options, currency, name }: { options: Option[]; currency: string; name: string }) {
  const firstAvailable = options.find((o) => o.available) ?? options[0];
  const [id, setId] = useState(firstAvailable?.id);
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const sel = options.find((o) => o.id === id) ?? firstAvailable;
  if (!sel) return null;
  const sale = sel.compareAtCents && sel.compareAtCents > sel.priceCents;
  return (
    <div className="space-y-5">
      <p className="flex items-baseline gap-3">
        <span className="text-3xl font-extrabold tracking-tight">{formatMoney(sel.priceCents, currency)}</span>
        {sale && <span className="text-lg text-slate-400 line-through">{formatMoney(sel.compareAtCents!, currency)}</span>}
      </p>
      {options.length > 1 && (
        <fieldset>
          <legend className="text-sm font-bold">Choose an option</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {options.map((o) => (
              <label key={o.id} className={`cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-semibold transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#e4222a]/25 ${o.id === sel.id ? "border-brand bg-[#fdecec] text-brand" : "border-slate-200 bg-white hover:border-slate-300"} ${o.available ? "" : "text-slate-400 line-through"}`}>
                <input type="radio" name="option" value={o.id} checked={o.id === sel.id} onChange={() => { setId(o.id); setQty(1); }} className="sr-only" />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <p className={`text-sm font-semibold ${!sel.available ? "text-red-600" : sel.fewLeft ? "text-[#a36a00]" : "text-[#1c673e]"}`} role="status">
        {!sel.available ? "Sold out" : sel.fewLeft ? `Only ${sel.fewLeft} left` : "In stock"}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-12 items-center rounded-full border border-slate-300 bg-white" role="group" aria-label="Quantity">
          <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty <= 1 || !sel.available} aria-label="One less" className="grid size-12 place-items-center rounded-full hover:bg-slate-100 disabled:opacity-40"><Minus className="size-4" /></button>
          <span className="w-8 text-center font-bold" aria-live="polite">{qty}</span>
          <button type="button" onClick={() => setQty(Math.min(sel.fewLeft ?? 99, qty + 1))} disabled={!sel.available || qty >= (sel.fewLeft ?? 99)} aria-label="One more" className="grid size-12 place-items-center rounded-full hover:bg-slate-100 disabled:opacity-40"><Plus className="size-4" /></button>
        </div>
        <button type="button" disabled={!sel.available} onClick={() => add(sel.id, qty, `${name}${options.length > 1 ? ` (${sel.label})` : ""}`)} className="inline-flex h-12 min-w-48 flex-1 items-center justify-center gap-2 rounded-full bg-brand px-8 text-base font-bold text-white shadow-sm transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-slate-300">
          <ShoppingCart className="size-5" />{sel.available ? "Add to cart" : "Sold out"}
        </button>
      </div>
      <p className="text-sm text-slate-500">Pay when your order is delivered.</p>
    </div>
  );
}
