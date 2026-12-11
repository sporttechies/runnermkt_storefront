"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { CouponBox } from "@/components/coupon-box";
import { priceCart, type CartLine, type PricedCart } from "@/lib/api";
import { formatMoney, thumb } from "@/lib/format";

export function LineRow({ l, currency, onQty, onRemove }: { l: CartLine; currency: string; onQty?: (q: number) => void; onRemove?: () => void }) {
  const price = l.priceCents ?? 0;
  const short = (l.available ?? 0) < l.quantity;
  return (
    <li className="flex gap-3 py-4">
      <Link href={`/products/${l.slug}`} className="size-20 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-white sm:size-24">
        {l.imageUrl
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={thumb(l.imageUrl, 240)} alt="" className="size-full object-contain p-1" />
          : null}
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={`/products/${l.slug}`} className="line-clamp-2 font-medium hover:text-brand">{l.name}</Link>
        <p className="text-sm text-slate-500">{l.label}</p>
        <p className="mt-1 font-bold">{formatMoney(price * Math.min(l.quantity, l.available ?? l.quantity), currency)}{l.quantity > 1 && <span className="ml-2 text-xs font-normal text-slate-500">{formatMoney(price, currency)} each</span>}</p>
        {short && <p className="mt-1 text-xs font-semibold text-[#b45309]">Only {l.available} available. We&apos;ll order {l.available}.</p>}
        {(onQty || onRemove) && (
          <div className="mt-2 flex items-center gap-4">
            {onQty && (
              <span className="inline-flex h-9 items-center rounded-full border border-slate-300 bg-white">
                <button type="button" aria-label="One less" disabled={l.quantity <= 1} onClick={() => onQty(l.quantity - 1)} className="grid size-9 place-items-center rounded-full hover:bg-slate-100 disabled:opacity-40"><Minus className="size-3.5" /></button>
                <span className="w-7 text-center text-sm font-bold">{l.quantity}</span>
                <button type="button" aria-label="One more" disabled={l.quantity >= (l.available ?? 99)} onClick={() => onQty(l.quantity + 1)} className="grid size-9 place-items-center rounded-full hover:bg-slate-100 disabled:opacity-40"><Plus className="size-3.5" /></button>
              </span>
            )}
            {onRemove && <button type="button" onClick={onRemove} className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"><Trash2 className="size-4" />Remove</button>}
          </div>
        )}
      </div>
    </li>
  );
}

export default function CartPage() {
  const { items, ready, setQuantity, remove, coupon } = useCart();
  const [priced, setPriced] = useState<PricedCart | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    if (items.length === 0) { setPriced(null); return; }
    let live = true;
    const t = setTimeout(() => {
      priceCart(items, coupon).then((p) => { if (live) { setPriced(p); setError(""); } }).catch((e) => live && setError(e instanceof Error ? e.message : "We couldn't update your cart."));
    }, 150);
    return () => { live = false; clearTimeout(t); };
  }, [items, ready, coupon]);

  if (!ready) return <p className="p-10 text-center text-slate-500">Loading…</p>;
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-white text-slate-400 shadow-sm"><ShoppingCart className="size-9" /></span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">Your cart is empty</h1>
        <p className="mt-2 text-slate-600">Browse the shop and add something you like.</p>
        <Link href="/products" className="mt-6 inline-block rounded-full bg-brand px-8 py-3 text-sm font-bold text-white hover:bg-brand-dark">Start shopping</Link>
      </div>
    );
  }
  const gone = priced?.lines.filter((l) => l.gone) ?? [];
  const currency = priced?.currency ?? "KES";
  return (
    <div className="mx-auto max-w-[1280px] px-3 py-4 sm:px-6 sm:py-5">
      <h1 className="mb-4 text-2xl font-extrabold tracking-tight">Cart <span className="text-base font-normal text-slate-500">({items.reduce((n, i) => n + i.quantity, 0)} items)</span></h1>
      {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {!priced && !error && <p className="rounded-xl bg-white p-8 text-center text-slate-500">Checking prices…</p>}
          {priced?.groups.map((g) => (
            <section key={g.seller.id} className="rounded-xl bg-white px-4 py-3 sm:px-5">
              <h2 className="border-b border-slate-100 pb-2 text-sm text-slate-500">Sold by <Link href={`/sellers/${g.seller.slug}`} className="font-bold text-slate-900 hover:text-brand">{g.seller.name}</Link></h2>
              <ul className="divide-y divide-slate-100">{g.lines.map((l) => <LineRow key={l.variantId} l={{ ...l, quantity: items.find((i) => i.variantId === l.variantId)?.quantity ?? l.quantity }} currency={currency} onQty={(q) => setQuantity(l.variantId, q)} onRemove={() => remove(l.variantId)} />)}</ul>
              <p className="border-t border-slate-100 pt-2 text-right text-sm text-slate-500">Delivery from this seller: <span className="font-semibold text-slate-800">{g.shippingCents ? formatMoney(g.shippingCents, currency) : "Free"}</span></p>
            </section>
          ))}
          {gone.length > 0 && (
            <section className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 sm:px-5">
              <h2 className="text-sm font-bold text-amber-900">No longer available</h2>
              <ul className="divide-y divide-amber-100">
                {gone.map((l) => <li key={l.variantId} className="flex items-center justify-between gap-3 py-3 text-sm"><span>{l.name ? `${l.name} (${l.label})` : "An item that was removed from the shop"}</span><button type="button" onClick={() => remove(l.variantId)} className="font-semibold text-brand hover:underline">Remove</button></li>)}
              </ul>
            </section>
          )}
        </div>
        <aside className="h-fit rounded-xl bg-white p-5 lg:sticky lg:top-40">
          <h2 className="text-lg font-bold">Order summary</h2>
          {priced && (
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-600">Items</dt><dd>{formatMoney(priced.subtotalCents, currency)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-600">Delivery</dt><dd>{priced.shippingCents ? formatMoney(priced.shippingCents, currency) : "Free"}</dd></div>
              {priced.discountCents > 0 && <div className="flex justify-between text-leaf-dark"><dt>Coupon</dt><dd>-{formatMoney(priced.discountCents, currency)}</dd></div>}
              <div className="flex justify-between border-t border-slate-100 pt-3 text-lg font-extrabold"><dt>Total</dt><dd>{formatMoney(priced.totalCents, currency)}</dd></div>
            </dl>
          )}
          {priced && priced.groups.length > 0 && <CouponBox priced={priced} />}
          {priced?.mixedCurrencies && <p className="mt-3 text-sm text-red-600">Your cart has items priced in different currencies. Please order them separately.</p>}
          {priced && priced.groups.length > 0 && !priced.mixedCurrencies
            ? <Link href="/checkout" className="mt-5 block rounded-full bg-brand py-3.5 text-center text-sm font-bold text-white hover:bg-brand-dark">Checkout ({formatMoney(priced.totalCents, currency)})</Link>
            : <span className="mt-5 block rounded-full bg-slate-200 py-3.5 text-center text-sm font-bold text-slate-500">Checkout</span>}
          <p className="mt-3 text-center text-xs text-slate-500">You pay when your order is delivered.</p>
        </aside>
      </div>
    </div>
  );
}
