"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileText, Smartphone, Star } from "lucide-react";
import type { Order, OrderActions, OrderItem, SellerOrder } from "@/lib/api";
import { formatMoney, thumb } from "@/lib/format";
import { OrderStatus, orderDate } from "@/components/order-status";
import { ErrorNote, Modal, Notice, areaCls, dangerBtn, errMsg, ghostBtn, inputCls, primaryBtn } from "@/components/modal";

const STEP: Record<string, string> = { pending: "Order placed", confirmed: "Seller confirmed", received: "Received by RunnerMKT", packed: "Packed", out_for_delivery: "On the way", delivered: "Delivered", cancelled: "Cancelled" };
const RETURN_TONE: Record<string, string> = { requested: "bg-amber-100 text-amber-900", approved: "bg-sky-100 text-sky-900", rejected: "bg-slate-200 text-slate-700", received: "bg-indigo-100 text-indigo-900", refunded: "bg-emerald-100 text-emerald-900" };
const RETURN_LABEL: Record<string, string> = { requested: "Waiting for the seller", approved: "Approved: send the items back", rejected: "Declined", received: "Items received", refunded: "Refunded" };
const REASONS: [string, string][] = [["wrong_size", "Wrong size or fit"], ["damaged", "Damaged or faulty"], ["not_as_described", "Not as described"], ["changed_mind", "Changed my mind"], ["other", "Something else"]];

/** Quantity of each item that is not already part of a (non-declined) return. */
const returnable = (s: SellerOrder) => {
  const used = new Map<string, number>();
  for (const r of s.returns ?? []) if (r.status !== "rejected") for (const i of r.items) used.set(i.orderItemId, (used.get(i.orderItemId) || 0) + i.quantity);
  return s.items.some((i) => i.quantity > (used.get(i.id) || 0));
};

/** The order screen shared by signed-in customers and guests: parts, tracking, cancel, review, return. */
export function OrderDetail({ order, onChange, actions, placed, invoiceHref }: { order: Order; onChange: (o: Order) => void; actions: OrderActions; placed?: boolean; invoiceHref?: string }) {
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState<OrderItem | null>(null);
  const [returning, setReturning] = useState<SellerOrder | null>(null);
  const [thanks, setThanks] = useState("");
  const a = order.shipTo;
  const pickup = order.deliveryPoint?.type === "pickup";
  const allCancelled = order.sellerOrders.every((s) => s.status === "cancelled");
  const cancelledTotal = order.sellerOrders.filter((s) => s.status === "cancelled").reduce((n, s) => n + s.totalCents, 0) + (allCancelled ? order.shippingCents : 0);

  return (
    <div className="space-y-4">
      {placed && <Notice message={order.paymentMethod === "cod" ? "Thank you! Your order was placed. We emailed you a confirmation. The sellers will confirm and bring your items to RunnerMKT, and we deliver them to you." : "Thank you! Your order was placed. We emailed you a confirmation. Complete the payment below so the sellers can get started."} />}
      <PaymentPanel order={order} onChange={onChange} actions={actions} invoiceHref={invoiceHref} />
      {thanks && <Notice message={thanks} />}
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
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-medium">{i.name}</p><p className="text-sm text-slate-500">{i.label} × {i.quantity}</p>
                  {s.canReview && i.productId && (i.reviewed
                    ? <p className="mt-1 text-xs font-semibold text-leaf-dark">✓ You reviewed this</p>
                    : <button type="button" onClick={() => setReviewing(i)} className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"><Star className="size-4" />Rate this product</button>)}
                </div>
                <p className="font-semibold">{formatMoney(i.lineTotalCents, order.currency)}</p>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-sm">
            <span className="text-slate-500">{s.discountCents ? `Coupon -${formatMoney(s.discountCents, order.currency)} · ` : ""}Items total <span className="font-bold text-slate-900">{formatMoney(s.totalCents, order.currency)}</span></span>
            {s.status === "pending" && <button type="button" onClick={() => setCancelling(s.id)} className="font-semibold text-brand hover:underline">Cancel this part</button>}
            {s.canReturn && returnable(s) && <button type="button" onClick={() => setReturning(s)} className="font-semibold text-brand hover:underline">Return items</button>}
          </div>
          {s.status === "delivered" && !s.canReturn && (s.returns?.length ?? 0) === 0 && <p className="mt-2 text-xs text-slate-400">The return period for this order has ended.</p>}
          {s.status === "out_for_delivery" && <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">{pickup ? "Your order is packed and ready for you to collect." : "RunnerMKT is on the way with your order."}</p>}
          {s.timeline.length > 1 && (
            <ol className="mt-3 space-y-1.5 border-l-2 border-slate-100 pl-4 text-sm">
              {s.timeline.map((e, i) => <li key={i} className="relative"><span className="absolute -left-[22px] top-1.5 size-2.5 rounded-full bg-brand" /><span className="font-semibold">{STEP[e.status] ?? e.status}</span> <span className="text-slate-500">{orderDate(e.at)}</span></li>)}
            </ol>
          )}
          {s.status === "cancelled" && <p className="mt-2 text-sm text-slate-500">Cancelled{s.cancelledBy ? ` by ${s.cancelledBy === "customer" ? "you" : s.cancelledBy === "seller" ? "the seller" : "RunnerMKT"}` : ""}{s.cancelReason ? `: ${s.cancelReason}` : "."}</p>}
          {(s.returns ?? []).map((r) => (
            <div key={r.id} className="mt-3 rounded-lg border border-slate-200 p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-bold">Return · {r.reasonLabel}</span><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${RETURN_TONE[r.status]}`}>{RETURN_LABEL[r.status]}</span></div>
              <p className="mt-1 text-slate-600">{r.items.map((i) => `${i.name} (${i.label}) × ${i.quantity}`).join(", ")}</p>
              {r.responseNote && <p className="mt-1 text-slate-600"><span className="font-semibold">Seller:</span> {r.responseNote}</p>}
              {r.status !== "rejected" && <p className="mt-1 text-slate-500">Refund: {formatMoney(r.refundCents, order.currency)}</p>}
            </div>
          ))}
        </section>
      ))}

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl bg-white p-5 text-sm">
          <h2 className="font-bold">{pickup ? "Collect from" : "Delivered to"}</h2>
          <p className="mt-2 text-slate-600"><span className="font-semibold text-slate-800">{order.deliveryPoint?.name || a.line1}</span>{a.line2 ? <><br />Note: {a.line2}</> : null}<br />{a.recipient} · {a.phone}</p>
          {order.note && <p className="mt-3 text-slate-600"><span className="font-semibold">Your note:</span> {order.note}</p>}
        </section>
        <section className="rounded-xl bg-white p-5 text-sm">
          <h2 className="font-bold">Payment</h2>
          <p className="mt-2 text-slate-600">{{ cod: "Pay on delivery", mpesa: "M-Pesa", paystack: "Paystack", invoice: "Invoice" }[order.paymentMethod]}{order.paymentMethod !== "cod" && <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-bold ${order.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>{order.paymentStatus === "paid" ? "Paid" : "Not paid yet"}</span>}</p>
          <dl className="mt-3 space-y-1.5">
            <div className="flex justify-between"><dt className="text-slate-500">Items</dt><dd>{formatMoney(order.subtotalCents, order.currency)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Delivery</dt><dd>{order.shippingCents ? formatMoney(order.shippingCents, order.currency) : "Free"}</dd></div>
            {order.discountCents > 0 && <div className="flex justify-between text-leaf-dark"><dt>Coupon {order.couponCode}</dt><dd>-{formatMoney(order.discountCents, order.currency)}</dd></div>}
            {cancelledTotal > 0 && <div className="flex justify-between"><dt className="text-slate-500">Cancelled</dt><dd>-{formatMoney(cancelledTotal, order.currency)}</dd></div>}
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-extrabold"><dt>{order.paymentStatus === "paid" ? "Paid" : "To pay"}</dt><dd>{formatMoney(order.totalCents - cancelledTotal, order.currency)}</dd></div>
          </dl>
        </section>
      </div>

      {cancelling && <CancelModal onClose={() => setCancelling(null)} run={(reason) => actions.cancelPart(cancelling, reason).then((o) => { onChange(o); setCancelling(null); })} />}
      {reviewing && <ReviewModal item={reviewing} onClose={() => setReviewing(null)} run={(b) => actions.review(b).then((o) => { onChange(o); setReviewing(null); setThanks("Thanks for your review!"); })} />}
      {returning && <ReturnModal part={returning} currency={order.currency} onClose={() => setReturning(null)} run={(b) => actions.returnItems(returning.id, b).then((o) => { onChange(o); setReturning(null); setThanks("Your return request was sent to the seller. We'll email you when they respond."); })} />}
    </div>
  );
}

function CancelModal({ onClose, run }: { onClose: () => void; run: (reason: string) => Promise<void> }) {
  const [reason, setReason] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  return (
    <Modal title="Cancel this part of your order?" onClose={onClose}>
      <p className="text-sm text-slate-600">The seller hasn&apos;t confirmed it yet, so you can cancel it. The items go back on the shelf and you won&apos;t pay for them.</p>
      <label className="mt-3 block text-sm font-semibold">Reason <span className="font-normal text-slate-400">(optional)</span><input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} className={inputCls} /></label>
      <div className="mt-3"><ErrorNote message={error} /></div>
      <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={onClose} className={ghostBtn}>Keep it</button>
        <button type="button" disabled={busy} onClick={async () => { setBusy(true); setError(""); try { await run(reason.trim()); } catch (e) { setError(errMsg(e)); setBusy(false); } }} className={dangerBtn}>{busy ? "Cancelling…" : "Cancel it"}</button></div>
    </Modal>
  );
}

function ReviewModal({ item, onClose, run }: { item: OrderItem; onClose: () => void; run: (b: { productId: string; rating: number; title: string | null; body: string | null }) => Promise<void> }) {
  const [rating, setRating] = useState(0); const [hover, setHover] = useState(0); const [title, setTitle] = useState(""); const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function submit() {
    if (!rating) { setError("Choose a star rating."); return; }
    setBusy(true); setError("");
    try { await run({ productId: item.productId!, rating, title: title.trim() || null, body: body.trim() || null }); } catch (e) { setError(errMsg(e)); setBusy(false); }
  }
  return (
    <Modal title="Rate this product" onClose={onClose}>
      <p className="text-sm font-medium">{item.name} <span className="text-slate-500">({item.label})</span></p>
      <div className="mt-3 flex gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Star rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onMouseEnter={() => setHover(n)} onClick={() => setRating(n)} className="p-0.5">
            <Star className={`size-9 transition ${(hover || rating) >= n ? "fill-[#f5a623] text-[#f5a623]" : "text-slate-300"}`} />
          </button>
        ))}
      </div>
      <label className="mt-3 block text-sm font-semibold">Headline <span className="font-normal text-slate-400">(optional)</span><input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} className={inputCls} /></label>
      <label className="mt-3 block text-sm font-semibold">Your review <span className="font-normal text-slate-400">(optional)</span><textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} rows={4} className={areaCls} /></label>
      <p className="mt-2 text-xs text-slate-500">Your first name and last initial are shown with the review.</p>
      <div className="mt-3"><ErrorNote message={error} /></div>
      <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={onClose} className={ghostBtn}>Not now</button><button type="button" disabled={busy} onClick={submit} className={primaryBtn}>{busy ? "Sending…" : "Post review"}</button></div>
    </Modal>
  );
}

function ReturnModal({ part, currency, onClose, run }: { part: SellerOrder; currency: string; onClose: () => void; run: (b: { reason: string; details: string | null; items: { orderItemId: string; quantity: number }[] }) => Promise<void> }) {
  const returned = new Map<string, number>();
  for (const r of part.returns ?? []) if (r.status !== "rejected") for (const i of r.items) returned.set(i.orderItemId, (returned.get(i.orderItemId) || 0) + i.quantity);
  const left = (i: OrderItem) => i.quantity - (returned.get(i.id) || 0);
  const open = part.items.filter((i) => left(i) > 0);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [reason, setReason] = useState(""); const [details, setDetails] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const refund = open.reduce((n, i) => n + (qty[i.id] || 0) * i.unitPriceCents, 0);
  async function submit() {
    const items = Object.entries(qty).filter(([, q]) => q > 0).map(([orderItemId, quantity]) => ({ orderItemId, quantity }));
    if (!items.length) { setError("Choose at least one item to return."); return; }
    if (!reason) { setError("Choose a reason."); return; }
    setBusy(true); setError("");
    try { await run({ reason, details: details.trim() || null, items }); } catch (e) { setError(errMsg(e)); setBusy(false); }
  }
  return (
    <Modal title="Return items" onClose={onClose}>
      {open.length === 0 ? <p className="text-sm text-slate-600">Everything in this order is already in a return.</p> : (
        <>
          <ul className="divide-y divide-slate-100">
            {open.map((i) => (
              <li key={i.id} className="flex items-center gap-3 py-2.5 text-sm">
                <div className="min-w-0 flex-1"><p className="line-clamp-2 font-medium">{i.name}</p><p className="text-slate-500">{i.label} · {formatMoney(i.unitPriceCents, currency)} each</p></div>
                <select aria-label={`Quantity of ${i.name} to return`} value={qty[i.id] || 0} onChange={(e) => setQty({ ...qty, [i.id]: Number(e.target.value) })} className="h-10 rounded-lg border border-slate-200 bg-white px-2 text-sm">
                  {Array.from({ length: left(i) + 1 }, (_, n) => <option key={n} value={n}>{n === 0 ? "None" : n}</option>)}
                </select>
              </li>
            ))}
          </ul>
          <label className="mt-3 block text-sm font-semibold">Reason
            <select value={reason} onChange={(e) => setReason(e.target.value)} className={inputCls}><option value="">Choose…</option>{REASONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label className="mt-3 block text-sm font-semibold">Tell the seller more <span className="font-normal text-slate-400">(optional)</span><textarea value={details} onChange={(e) => setDetails(e.target.value)} maxLength={500} rows={3} className={areaCls} /></label>
          {refund > 0 && <p className="mt-3 text-sm text-slate-600">Refund if accepted: <span className="font-bold text-slate-900">{formatMoney(refund, currency)}</span></p>}
          <div className="mt-3"><ErrorNote message={error} /></div>
          <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={onClose} className={ghostBtn}>Cancel</button><button type="button" disabled={busy} onClick={submit} className={primaryBtn}>{busy ? "Sending…" : "Send return request"}</button></div>
        </>
      )}
    </Modal>
  );
}

/** Shown on any prepaid order until it is paid: M-Pesa prompt, Paystack button, or the invoice with our bank details. */
function PaymentPanel({ order, onChange, actions, invoiceHref }: { order: Order; onChange: (o: Order) => void; actions: OrderActions; invoiceHref?: string }) {
  const live = order.sellerOrders.some((s) => s.status !== "cancelled");
  const [phone, setPhone] = useState(order.contact.phone || "");
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const [ref, setRef] = useState(""); const [claimed, setClaimed] = useState(false);
  const attempt = order.payment?.attempt;
  const waiting = order.paymentMethod === "mpesa" && order.paymentStatus === "unpaid" && attempt?.status === "pending";

  // While the M-Pesa prompt is open, ask the server every few seconds whether it was paid.
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(() => { actions.checkPayment().then(onChange).catch(() => {}); }, 5000);
    return () => clearInterval(t);
  }, [waiting, actions, onChange]);

  if (order.paymentMethod === "cod" || !live) return null;
  if (order.paymentStatus === "paid") return <p className="flex items-center gap-2 rounded-xl border border-[#d6ecdf] bg-[#eaf5ee] px-4 py-3 text-sm font-semibold text-[#1c673e]"><CheckCircle2 className="size-5" />Payment received. Thank you!{order.invoice && invoiceHref && <a href={invoiceHref} className="ml-auto underline">View receipt</a>}</p>;

  const total = formatMoney(order.invoice?.amountCents ?? order.totalCents, order.currency);
  async function run(fn: () => Promise<unknown>) { setBusy(true); setError(""); try { await fn(); } catch (e) { setError(errMsg(e)); } setBusy(false); }

  return (
    <section className="rounded-xl border-2 border-brand bg-white p-5">
      <h2 className="text-lg font-bold">Pay for this order <span className="text-brand">{total}</span></h2>
      {order.paymentMethod === "mpesa" && (
        <div className="mt-3 text-sm">
          {waiting ? (
            <p className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-slate-700"><Smartphone className="mt-0.5 size-5 shrink-0 text-brand" /><span><span className="font-semibold">Check your phone.</span> Enter your M-Pesa PIN to pay {total}. This page updates by itself when we receive it.</span></p>
          ) : <p className="text-slate-600">We&apos;ll send a payment prompt to your phone. Enter your M-Pesa PIN to finish.</p>}
          {attempt?.status === "failed" && <p role="alert" className="mt-2 text-red-600">{attempt.failure || "The last payment wasn't completed."} You can try again.</p>}
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <label className="text-sm font-semibold">M-Pesa phone number<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="0712 345 678" className={`${inputCls} w-56`} /></label>
            <button type="button" disabled={busy} onClick={() => run(() => actions.payMpesa(phone).then(onChange))} className={`${primaryBtn} h-11`}>{busy ? "Sending…" : waiting ? "Send the prompt again" : "Pay with M-Pesa"}</button>
          </div>
        </div>
      )}
      {order.paymentMethod === "paystack" && (
        <div className="mt-3 text-sm">
          <p className="text-slate-600">You&apos;ll go to Paystack&apos;s secure page to pay by card, M-Pesa or bank, then come straight back here.</p>
          {attempt?.status === "failed" && <p role="alert" className="mt-2 text-red-600">{attempt.failure || "The last payment wasn't completed."} You can try again.</p>}
          <button type="button" disabled={busy} onClick={() => run(async () => { const r = await actions.payPaystack(); window.location.assign(r.url); })} className={`${primaryBtn} mt-3`}>{busy ? "Opening Paystack…" : "Pay now"}</button>
        </div>
      )}
      {order.paymentMethod === "invoice" && order.invoice && (
        <div className="mt-3 text-sm">
          <p className="text-slate-600">Invoice <span className="font-bold text-slate-900">{order.invoice.number}</span>. Pay by <span className="font-semibold">{orderDate(order.invoice.dueAt)}</span>, using the reference <span className="font-bold text-slate-900">{order.number}</span>. We start on your order as soon as we receive the money.</p>
          <dl className="mt-3 grid gap-x-6 gap-y-1.5 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
            {([["Bank", order.invoice.bank.bankName], ["Account name", order.invoice.bank.accountName], ["Account number", order.invoice.bank.accountNumber], ["Branch", order.invoice.bank.branch], ["SWIFT", order.invoice.bank.swift], ["M-Pesa paybill", order.invoice.bank.paybill], ["Paybill account", order.invoice.bank.paybill ? order.invoice.bank.paybillAccount : ""], ["M-Pesa till", order.invoice.bank.till]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-slate-500">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
          {order.invoice.bank.instructions && <p className="mt-2 text-slate-600">{order.invoice.bank.instructions}</p>}
          {invoiceHref && <a href={invoiceHref} className="mt-3 inline-flex items-center gap-1.5 font-semibold text-brand hover:underline"><FileText className="size-4" />Open printable invoice</a>}
          <div className="mt-4 border-t border-slate-100 pt-3">
            {order.invoice.reportedAt || claimed ? <p className="text-slate-600">Thanks! We have your payment reference <span className="font-semibold">{order.invoice.customerReference || ref}</span> and will confirm your payment shortly.</p> : (
              <form onSubmit={(e) => { e.preventDefault(); run(() => actions.claimInvoice(ref.trim()).then((o) => { onChange(o); setClaimed(true); })); }} className="flex flex-wrap items-end gap-2">
                <label className="text-sm font-semibold">Already paid? Enter the M-Pesa code or bank slip number<input value={ref} onChange={(e) => setRef(e.target.value)} required minLength={3} maxLength={120} className={`${inputCls} w-72`} /></label>
                <button disabled={busy} className={`${ghostBtn} h-11`}>{busy ? "Sending…" : "I have paid"}</button>
              </form>
            )}
          </div>
        </div>
      )}
      <div className="mt-3"><ErrorNote message={error} /></div>
    </section>
  );
}
