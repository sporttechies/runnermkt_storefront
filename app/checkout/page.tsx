"use client";

import { useCallback, useEffect, useState } from "react";
import { SellerName } from "@/components/official-badge";
import Link from "next/link";
import { DirectionsLink } from "@/components/directions-link";
import { CreditCard, FileText, MapPin, Store, Wallet } from "lucide-react";
import { useCart } from "@/lib/cart";
import { ApiError, getToken, guestApi, priceCart, publicApi, storeApi, type DeliveryPoint, type PayOption, type PaymentMethod, type PricedCart } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { ErrorNote, Notice, errMsg, inputCls } from "@/components/modal";
import { CouponBox } from "@/components/coupon-box";
import { LineRow } from "@/app/cart/page";

export default function CheckoutPage() {
  const { items, ready, clear, coupon } = useCart();
  const [mode, setMode] = useState<"loading" | "member" | "guest">("loading");
  const [guest, setGuest] = useState({ name: "", email: "", phone: "" });
  const g = (k: keyof typeof guest) => ({ value: guest[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setGuest({ ...guest, [k]: e.target.value }) });
  const [priced, setPriced] = useState<PricedCart | null>(null);
  const [points, setPoints] = useState<DeliveryPoint[] | null>(null);
  const [pointId, setPointId] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [me, setMe] = useState<{ name: string; phone: string; email: string }>({ name: "", phone: "", email: "" });
  const [note, setNote] = useState("");
  const [methods, setMethods] = useState<PayOption[] | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("cod");
  useEffect(() => { publicApi.paymentMethods().then((m) => { setMethods(m); setMethod((cur) => (m.some((x) => x.id === cur) ? cur : m[0]?.id ?? "cod")); }).catch(() => setMethods([{ id: "cod", label: "Pay on delivery", description: "Pay in cash or M-Pesa to the RunnerMKT rider when your order arrives." }])); }, []);
  const [error, setError] = useState("");
  const [needsVerify, setNeedsVerify] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const guestEmail = mode === "guest" ? guest.email : "";
  useEffect(() => { publicApi.deliveryPoints().then(setPoints).catch((e) => { setPoints([]); setError(errMsg(e)); }); }, []);
  const loadCart = useCallback(() => priceCart(items, coupon, guestEmail || me.email, pointId).then(setPriced).catch((e) => setError(errMsg(e))), [items, coupon, guestEmail, me.email, pointId]);

  useEffect(() => {
    if (!ready) return;
    const signedIn = !!getToken();
    setMode(signedIn ? "member" : "guest");
    if (items.length === 0) return;
    loadCart();
    if (!signedIn) return;
    storeApi.me().then((r) => { setMe({ name: r.user.name, phone: r.phone ?? "", email: r.user.email }); setMemberPhone((cur) => cur || r.phone || ""); }).catch((e) => { if (!(e instanceof ApiError && e.status === 401)) setError(errMsg(e)); });
  }, [ready, items.length, loadCart]); // eslint-disable-line react-hooks/exhaustive-deps
  // The coupon check depends on the email (a code can be once per customer), so re-price once a guest has typed theirs.
  useEffect(() => { if (mode !== "guest" || !coupon || !/^\S+@\S+\.\S+$/.test(guest.email)) return; const t = setTimeout(loadCart, 500); return () => clearTimeout(t); }, [guest.email]); // eslint-disable-line react-hooks/exhaustive-deps

  async function place() {
    setBusy(true); setError(""); setNeedsVerify(false);
    try {
      if (mode === "guest") {
        const order = await guestApi.placeOrder({
          contact: { name: guest.name.trim(), email: guest.email.trim(), phone: guest.phone.trim() },
          deliveryPointId: pointId, deliveryNote: deliveryNote.trim() || null,
          note: note.trim() || null, couponCode: coupon || null, paymentMethod: method, items,
        });
        clear();
        window.location.replace(`/track?number=${encodeURIComponent(order.number)}&email=${encodeURIComponent(order.contact.email)}&placed=1`);
        return;
      }
      const order = await storeApi.placeOrder({ deliveryPointId: pointId, deliveryNote: deliveryNote.trim() || null, phone: memberPhone.trim() || null, note: note.trim() || null, couponCode: coupon || null, paymentMethod: method, items });
      clear();
      window.location.replace(`/orders/${order.number}?placed=1`);
    } catch (e) {
      setError(errMsg(e));
      if (e instanceof ApiError && e.code === "email_unverified") setNeedsVerify(true);
      if (e instanceof ApiError && e.status === 409) loadCart();
      setBusy(false);
    }
  }
  async function resend() { try { await storeApi.resendVerification(); setSent(true); } catch (e) { setError(errMsg(e)); } }

  if (!ready || mode === "loading") return <p className="p-10 text-center text-slate-500">Loading…</p>;
  if (items.length === 0) return <div className="mx-auto max-w-md px-4 py-20 text-center"><h1 className="text-2xl font-extrabold">Nothing to check out</h1><Link href="/products" className="mt-4 inline-block font-semibold text-brand hover:underline">Back to the shop</Link></div>;
  const currency = priced?.currency ?? "KES";
  const guestOk = mode === "guest" && guest.name.trim().length > 1 && /^\S+@\S+\.\S+$/.test(guest.email.trim()) && guest.phone.trim().length > 4;
  const canPlace = !!priced && priced.groups.length > 0 && !priced.mixedCurrencies && (mode === "guest" ? guestOk : memberPhone.trim().length > 4) && !!pointId && !busy;

  return (
    <div className="mx-auto max-w-[1280px] px-3 py-4 sm:px-6 sm:py-5">
      <h1 className="mb-4 text-2xl font-extrabold tracking-tight">Checkout</h1>
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <section className="rounded-xl bg-white p-5">
            <h2 className="text-lg font-bold">1. Your details</h2>
            {mode === "guest" ? (
              <>
                <p className="mt-1 text-sm text-slate-600">No account needed. Already have one? <Link href="/login?next=/checkout" className="font-semibold text-brand hover:underline">Sign in</Link> for faster checkout.</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="text-sm font-semibold">Full name<input {...g("name")} autoComplete="name" required className={inputCls} /></label>
                  <label className="text-sm font-semibold">Phone<input {...g("phone")} type="tel" autoComplete="tel" required className={inputCls} /></label>
                  <label className="text-sm font-semibold sm:col-span-2">Email <span className="font-normal text-slate-400">(we send your confirmation and tracking link here)</span><input {...g("email")} type="email" autoComplete="email" required className={inputCls} /></label>
                </div>
              </>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <p className="text-sm text-slate-600 sm:col-span-2">Ordering as <span className="font-semibold">{me.name || "…"}</span> ({me.email})</p>
                <label className="text-sm font-semibold">Phone <span className="font-normal text-slate-400">(so we can reach you)</span><input value={memberPhone} onChange={(e) => setMemberPhone(e.target.value)} type="tel" autoComplete="tel" required className={inputCls} /></label>
              </div>
            )}
          </section>

          <section className="rounded-xl bg-white p-5">
            <h2 className="text-lg font-bold">2. Where should we deliver?</h2>
            <p className="mt-1 text-sm text-slate-600">RunnerMKT delivers your order in Iten. Pick the camp or place nearest to you, or collect it yourself from our station for free.</p>
            {points === null ? <p className="mt-3 text-sm text-slate-500">Loading…</p> : points.length === 0 ? <p className="mt-3 text-sm text-slate-600">Delivery isn&apos;t available right now. Please try again later.</p> : (
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {points.map((p) => (
                  <li key={p.id}>
                    <label className={`block h-full cursor-pointer rounded-xl border-2 p-4 text-sm transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/25 ${pointId === p.id ? "border-brand bg-[#fdecec]" : "border-slate-200 hover:border-slate-300"}`}>
                      <input type="radio" name="delivery-point" value={p.id} checked={pointId === p.id} onChange={() => setPointId(p.id)} className="sr-only" />
                      <span className="flex items-start gap-2 font-semibold">{p.type === "pickup" ? <Store className="mt-0.5 size-4 shrink-0 text-slate-400" /> : <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />}<span>{p.name}</span></span>
                      <span className="mt-1.5 block text-slate-600">{p.type === "pickup" ? "Pick up yourself" : "Delivered to you"} · <span className="font-semibold text-slate-800">{p.feeCents ? formatMoney(p.feeCents, currency) : "Free"}</span>{p.estimatedDays ? ` · ${p.estimatedDays}` : ""}</span>
                      {p.description && <span className="mt-1 block text-xs text-slate-500">{p.description}</span>}
                      {(p.type === "pickup" || p.latitude != null) && <span className="mt-3 block"><DirectionsLink point={p} /></span>}
                    </label>
                  </li>
                ))}
              </ul>
            )}
            <label className="mt-4 block text-sm font-semibold">Delivery note <span className="font-normal text-slate-400">(optional: room number, who to ask for…)</span>
              <input value={deliveryNote} onChange={(e) => setDeliveryNote(e.target.value)} maxLength={200} className={inputCls} />
            </label>
          </section>

          <section className="rounded-xl bg-white p-5">
            <h2 className="text-lg font-bold">3. Payment</h2>
            {methods === null ? <p className="mt-3 text-sm text-slate-500">Loading…</p> : (
              <div className="mt-3 space-y-3">
                {methods.map((m) => (
                  <label key={m.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 text-sm transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/25 ${method === m.id ? "border-brand bg-[#fdecec]" : "border-slate-200 hover:border-slate-300"}`}>
                    <input type="radio" name="payment" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="mt-1 size-4 accent-[#e4222a]" />
                    <span><span className="flex items-center gap-2 font-semibold">{m.id === "cod" ? <Wallet className="size-4" /> : m.id === "invoice" ? <FileText className="size-4" /> : <CreditCard className="size-4" />}{m.label}</span><span className="mt-1 block text-slate-600">{m.description}</span></span>
                  </label>
                ))}
                {method !== "cod" && <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">{method === "invoice" ? "You'll get an invoice with our payment details right after you place the order." : "You'll pay on the next screen right after you place the order."} Unpaid orders are cancelled after a while and the items go back on the shelf.</p>}
              </div>
            )}
          </section>

          <section className="rounded-xl bg-white p-5">
            <h2 className="text-lg font-bold">4. Your items</h2>
            {!priced ? <p className="mt-3 text-sm text-slate-500">Checking prices…</p> : priced.groups.map((g) => (
              <div key={g.seller.id} className="mt-3">
                <p className="text-sm text-slate-500">Sold by <span className="font-bold text-slate-900"><SellerName seller={g.seller} /></span></p>
                <ul className="divide-y divide-slate-100">{g.lines.map((l) => <LineRow key={l.variantId} l={l} currency={currency} />)}</ul>
              </div>
            ))}
            {priced && priced.lines.some((l) => l.gone) && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Some items are no longer available. <Link href="/cart" className="font-semibold underline">Review your cart</Link>.</p>}
            <label className="mt-4 block text-sm font-semibold">Note for your order <span className="font-normal text-slate-400">(optional)</span>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={2} placeholder="Gate code, best time to call…" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-normal outline-none focus:border-brand" />
            </label>
          </section>
        </div>

        <aside className="h-fit rounded-xl bg-white p-5 lg:sticky lg:top-40">
          <h2 className="text-lg font-bold">Order summary</h2>
          {priced && (
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-600">Items</dt><dd>{formatMoney(priced.subtotalCents, currency)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-600">Delivery</dt><dd>{!priced.deliveryPoint ? <span className="text-slate-500">Choose a place</span> : priced.shippingCents ? formatMoney(priced.shippingCents, currency) : "Free"}</dd></div>
              {priced.discountCents > 0 && <div className="flex justify-between text-leaf-dark"><dt>Coupon</dt><dd>-{formatMoney(priced.discountCents, currency)}</dd></div>}
              <div className="flex justify-between border-t border-slate-100 pt-3 text-lg font-extrabold"><dt>{method === "cod" ? "To pay" : "Total"}</dt><dd>{formatMoney(priced.totalCents, currency)}</dd></div>
            </dl>
          )}
          {priced && priced.groups.length > 0 && <CouponBox priced={priced} />}
          <div className="mt-4"><ErrorNote message={error} /></div>
          {needsVerify && (sent ? <Notice message="We sent a new confirmation email. Open it, then come back and place your order." /> : <button type="button" onClick={resend} className="mt-2 text-sm font-semibold text-brand underline">Send the confirmation email again</button>)}
          <button type="button" disabled={!canPlace} onClick={place} className="mt-4 w-full rounded-full bg-brand py-3.5 text-sm font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-slate-300">{busy ? "Placing your order…" : "Place order"}</button>
          {!pointId && <p className="mt-2 text-center text-xs text-slate-500">Choose where we should deliver to continue.</p>}
          <p className="mt-3 text-center text-xs text-slate-500">{method === "cod" ? "By placing your order, you agree to pay the total on delivery." : "You will pay for this order in the next step."}</p>
        </aside>
      </div>
    </div>
  );
}
