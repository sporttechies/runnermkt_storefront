"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ApiError, getToken, storeApi, type Order } from "@/lib/api";
import { formatMoney, thumb } from "@/lib/format";
import { OrderStatus, orderDate } from "@/components/order-status";
import { ErrorNote, Modal, Notice, errMsg, ghostBtn, dangerBtn } from "@/components/modal";

const STEP: Record<string, string> = { pending: "Order placed", confirmed: "Seller confirmed", shipped: "On the way", delivered: "Delivered", cancelled: "Cancelled" };

function OrderView() {
  const { number } = useParams<{ number: string }>();
  const placed = useSearchParams().get("placed");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [modalError, setModalError] = useState("");

  const load = useCallback(() => {
    if (!getToken()) { window.location.replace(`/login?next=/orders/${number}`); return; }
    storeApi.order(number).then(setOrder).catch((e) => { if (!(e instanceof ApiError && e.status === 401)) setError(errMsg(e)); });
  }, [number]);
  useEffect(load, [load]);

  async function cancel() {
    if (!cancelling) return;
    setBusy(true); setModalError("");
    try { setOrder(await storeApi.cancelPart(number, cancelling, reason.trim())); setCancelling(null); setReason(""); }
    catch (e) { setModalError(errMsg(e)); }
    setBusy(false);
  }

  if (error) return <div className="mx-auto max-w-md px-4 py-20 text-center"><p className="font-semibold">{error}</p><Link href="/orders" className="mt-3 inline-block font-semibold text-brand hover:underline">All my orders</Link></div>;
  if (!order) return <p className="p-10 text-center text-slate-500">Loading…</p>;
  const a = order.shipTo;
  const cancelledTotal = order.sellerOrders.filter((s) => s.status === "cancelled").reduce((n, s) => n + s.totalCents, 0);

  return (
    <div className="mx-auto max-w-4xl space-y-4 px-3 py-4 sm:px-6 sm:py-5">
      <div><Link href="/orders" className="text-sm font-semibold text-brand hover:underline">← My orders</Link>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Order {order.number}</h1>
        <p className="text-sm text-slate-500">Placed on {orderDate(order.createdAt)}</p></div>
      {placed && <Notice message="Thank you! Your order was placed. We emailed you a confirmation, and each seller will get started on their part." />}

      {order.sellerOrders.map((s) => (
        <section key={s.id} className="rounded-xl bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <p className="text-sm text-slate-500">Sold by <Link href={`/sellers/${s.seller.slug}`} className="font-bold text-slate-900 hover:text-brand">{s.seller.name}</Link></p>
            <OrderStatus status={s.status} />
          </div>
          <ul className="divide-y divide-slate-100">
            {s.items.map((i) => (
              <li key={i.id} className="flex gap-3 py-3">
                <span className="size-16 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-white">
                  {i.imageUrl
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={thumb(i.imageUrl, 160)} alt="" className="size-full object-contain p-0.5" />
                    : null}
                </span>
                <div className="min-w-0 flex-1"><p className="line-clamp-2 font-medium">{i.name}</p><p className="text-sm text-slate-500">{i.label} × {i.quantity}</p></div>
                <p className="font-semibold">{formatMoney(i.lineTotalCents, order.currency)}</p>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-sm">
            <span className="text-slate-500">Delivery {s.shippingCents ? formatMoney(s.shippingCents, order.currency) : "free"} · Total <span className="font-bold text-slate-900">{formatMoney(s.totalCents, order.currency)}</span></span>
            {s.status === "pending" && <button type="button" onClick={() => { setCancelling(s.id); setModalError(""); }} className="font-semibold text-brand hover:underline">Cancel this part</button>}
          </div>
          {(s.carrier || s.trackingRef) && <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700"><span className="font-semibold">Delivery:</span> {[s.carrier, s.trackingRef].filter(Boolean).join(" · ")}</p>}
          {s.timeline.length > 1 && (
            <ol className="mt-3 space-y-1.5 border-l-2 border-slate-100 pl-4 text-sm">
              {s.timeline.map((e, i) => <li key={i} className="relative"><span className="absolute -left-[22px] top-1.5 size-2.5 rounded-full bg-brand" /><span className="font-semibold">{STEP[e.status] ?? e.status}</span> <span className="text-slate-500">{orderDate(e.at)}</span></li>)}
            </ol>
          )}
          {s.status === "cancelled" && <p className="mt-2 text-sm text-slate-500">Cancelled{s.cancelledBy ? ` by ${s.cancelledBy === "customer" ? "you" : s.cancelledBy === "seller" ? "the seller" : "RunnerMKT"}` : ""}{s.cancelReason ? `: ${s.cancelReason}` : "."}</p>}
        </section>
      ))}

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl bg-white p-5 text-sm">
          <h2 className="font-bold">Delivery address</h2>
          <p className="mt-2 text-slate-600">{a.recipient}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{[a.city, a.region, a.postalCode].filter(Boolean).join(", ")}<br />{a.country}<br />{a.phone}</p>
          {order.note && <p className="mt-3 text-slate-600"><span className="font-semibold">Your note:</span> {order.note}</p>}
        </section>
        <section className="rounded-xl bg-white p-5 text-sm">
          <h2 className="font-bold">Payment</h2>
          <p className="mt-2 text-slate-600">Pay on delivery</p>
          <dl className="mt-3 space-y-1.5">
            <div className="flex justify-between"><dt className="text-slate-500">Items</dt><dd>{formatMoney(order.subtotalCents, order.currency)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Delivery</dt><dd>{order.shippingCents ? formatMoney(order.shippingCents, order.currency) : "Free"}</dd></div>
            {cancelledTotal > 0 && <div className="flex justify-between"><dt className="text-slate-500">Cancelled</dt><dd>-{formatMoney(cancelledTotal, order.currency)}</dd></div>}
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-extrabold"><dt>To pay</dt><dd>{formatMoney(order.totalCents - cancelledTotal, order.currency)}</dd></div>
          </dl>
        </section>
      </div>

      {cancelling && (
        <Modal title="Cancel this part of your order?" onClose={() => setCancelling(null)}>
          <p className="text-sm text-slate-600">The seller hasn&apos;t confirmed it yet, so you can cancel it. The items go back on the shelf and you won&apos;t pay for them.</p>
          <label className="mt-3 block text-sm font-semibold">Reason <span className="font-normal text-slate-400">(optional)</span><input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-brand" /></label>
          <div className="mt-3"><ErrorNote message={modalError} /></div>
          <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setCancelling(null)} className={ghostBtn}>Keep it</button><button type="button" disabled={busy} onClick={cancel} className={dangerBtn}>{busy ? "Cancelling…" : "Cancel it"}</button></div>
        </Modal>
      )}
    </div>
  );
}

export default function OrderPage() { return <Suspense fallback={<p className="p-10 text-center text-slate-500">Loading…</p>}><OrderView /></Suspense>; }
