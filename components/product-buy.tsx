"use client";

import { useState } from "react";
import type { Option } from "@/lib/server-api";
import { formatMoney } from "@/lib/format";

/** Option picker with live price and availability. The cart arrives in the next update. */
export function ProductBuy({ options, currency }: { options: Option[]; currency: string }) {
  const firstAvailable = options.find((o) => o.available) ?? options[0];
  const [id, setId] = useState(firstAvailable?.id);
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
              <label key={o.id} className={`cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-semibold transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#007cc2]/25 ${o.id === sel.id ? "border-[#007cc2] bg-[#e8f4fb] text-[#007cc2]" : "border-slate-200 bg-white hover:border-slate-300"} ${o.available ? "" : "text-slate-400 line-through"}`}>
                <input type="radio" name="option" value={o.id} checked={o.id === sel.id} onChange={() => setId(o.id)} className="sr-only" />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <p className={`text-sm font-semibold ${!sel.available ? "text-red-600" : sel.fewLeft ? "text-[#a36a00]" : "text-[#1c673e]"}`} role="status">
        {!sel.available ? "Sold out" : sel.fewLeft ? `Only ${sel.fewLeft} left` : "In stock"}
      </p>
      <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">Ordering opens very soon. Create an account now and you&apos;ll be ready.</p>
    </div>
  );
}
