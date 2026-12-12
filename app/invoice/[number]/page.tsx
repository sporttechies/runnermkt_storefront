"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Printer } from "lucide-react";
import { getToken, guestApi, storeApi, type Order } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { orderDate } from "@/components/order-status";
import { errMsg } from "@/components/modal";

/** A printable invoice / receipt. Signed-in customers open it by number; guests add ?email=. Use the browser's Print, then "Save as PDF". */
function Invoice() {
  const { number } = useParams<{ number: string }>();
  const email = useSearchParams().get("email") || "";
  const [o, setO] = useState<Order | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const load = getToken() ? storeApi.order(number) : email ? guestApi.track(number, email) : Promise.reject(new Error("Open the invoice from your order page or the email we sent you."));
    load.then(setO).catch((e) => setError(errMsg(e)));
  }, [number, email]);

  if (error) return <div className="mx-auto max-w-md px-4 py-20 text-center"><p className="font-semibold">{error}</p><Link href="/track" className="mt-3 inline-block font-semibold text-brand hover:underline">Track an order</Link></div>;
  if (!o) return <p className="p-10 text-center text-slate-500">Loading…</p>;
  const inv = o.invoice, paid = o.paymentStatus === "paid", a = o.shipTo;
  const live = o.sellerOrders.filter((s) => s.status !== "cancelled");
  const total = live.reduce((n, s) => n + s.totalCents, 0) + (live.length ? o.shippingCents : 0);
  return (
    <div className="mx-auto max-w-3xl px-3 py-5 sm:px-6">
      <div className="mb-4 flex justify-end print:hidden"><button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"><Printer className="size-4" />Print or save as PDF</button></div>
      <article className="relative overflow-hidden rounded-xl bg-white p-6 shadow-sm print:rounded-none print:p-0 print:shadow-none sm:p-10">
        {paid && <span className="pointer-events-none absolute right-8 top-24 rotate-[-12deg] rounded-lg border-4 border-emerald-600 px-4 py-1 text-3xl font-black uppercase tracking-widest text-emerald-600/70">Paid</span>}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="RunnerMKT" className="h-12 w-auto" />
          <div className="text-right"><p className="text-2xl font-extrabold tracking-tight">{paid ? "Receipt" : "Invoice"}</p><p className="text-sm text-slate-600">{inv?.number ?? o.number}</p></div>
        </header>
        <div className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
          <div><p className="font-bold">Billed to</p><p className="mt-1 text-slate-600">{o.contact.name}<br />{o.contact.email}<br />{o.contact.phone}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{[a.city, a.region].filter(Boolean).join(", ")}, {a.country}</p></div>
          <dl className="space-y-1.5 sm:text-right">
            <div><dt className="inline text-slate-500">Order </dt><dd className="inline font-semibold">{o.number}</dd></div>
            <div><dt className="inline text-slate-500">Date </dt><dd className="inline font-semibold">{orderDate(inv?.issuedAt ?? o.createdAt)}</dd></div>
            {inv && !paid && <div><dt className="inline text-slate-500">Due </dt><dd className="inline font-semibold">{orderDate(inv.dueAt)}</dd></div>}
            {paid && o.paidAt && <div><dt className="inline text-slate-500">Paid </dt><dd className="inline font-semibold">{orderDate(o.paidAt)}</dd></div>}
          </dl>
        </div>
        <table className="mt-6 w-full text-sm">
          <thead className="border-b border-slate-300 text-left text-xs uppercase tracking-wide text-slate-500"><tr><th className="py-2">Item</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Price</th><th className="py-2 text-right">Amount</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {live.map((s) => (
              <FragmentRows key={s.id} seller={s.seller.name} rows={s.items.map((i) => [`${i.name} (${i.label})`, String(i.quantity), formatMoney(i.unitPriceCents, o.currency), formatMoney(i.lineTotalCents, o.currency)])} delivery="" discount={s.discountCents ? formatMoney(-s.discountCents, o.currency) : ""} />
            ))}
          </tbody>
        </table>
        <div className="mt-4 ml-auto w-full max-w-xs space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-600"><span>Delivery{o.deliveryPoint?.name ? ` (${o.deliveryPoint.name})` : ""}</span><span>{o.shippingCents ? formatMoney(o.shippingCents, o.currency) : "Free"}</span></div>
          {o.discountCents > 0 && <div className="flex justify-between text-slate-600"><span>Coupon {o.couponCode}</span><span>-{formatMoney(o.discountCents, o.currency)}</span></div>}
          <div className="flex justify-between border-t border-slate-300 pt-2 text-lg font-extrabold"><span>{paid ? "Total paid" : "Total due"}</span><span>{formatMoney(total, o.currency)}</span></div>
        </div>
        {inv && !paid && (
          <section className="mt-8 rounded-lg border border-slate-200 p-4 text-sm">
            <p className="font-bold">How to pay</p>
            <dl className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
              {([["Bank", inv.bank.bankName], ["Account name", inv.bank.accountName], ["Account number", inv.bank.accountNumber], ["Branch", inv.bank.branch], ["SWIFT", inv.bank.swift], ["M-Pesa paybill", inv.bank.paybill], ["Paybill account", inv.bank.paybill ? inv.bank.paybillAccount : ""], ["M-Pesa till", inv.bank.till], ["Payment reference", o.number]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-slate-500">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
            </dl>
            {inv.bank.instructions && <p className="mt-2 text-slate-600">{inv.bank.instructions}</p>}
          </section>
        )}
        <p className="mt-8 text-center text-xs text-slate-400">Thank you for shopping on RunnerMKT.</p>
      </article>
    </div>
  );
}

function FragmentRows({ seller, rows, delivery, discount }: { seller: string; rows: string[][]; delivery: string; discount: string }) {
  return (
    <>
      <tr><td colSpan={4} className="pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Sold by {seller}</td></tr>
      {rows.map((r, i) => <tr key={i}><td className="py-2 pr-3">{r[0]}</td><td className="py-2 text-right">{r[1]}</td><td className="py-2 text-right">{r[2]}</td><td className="py-2 text-right font-semibold">{r[3]}</td></tr>)}
      {discount && <tr className="text-slate-600"><td className="py-1.5" colSpan={3}>Coupon share</td><td className="py-1.5 text-right">{discount}</td></tr>}
    </>
  );
}

export default function InvoicePage() { return <Suspense fallback={<p className="p-10 text-center text-slate-500">Loading…</p>}><Invoice /></Suspense>; }
