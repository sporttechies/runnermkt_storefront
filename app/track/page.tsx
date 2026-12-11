"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { guestActions, guestApi, type Order } from "@/lib/api";
import { orderDate } from "@/components/order-status";
import { OrderDetail } from "@/components/order-detail";
import { ErrorNote, errMsg, inputCls, primaryBtn } from "@/components/modal";

/** Follow an order without an account: order number + the email used at checkout. */
function Track() {
  const q = useSearchParams();
  const [number, setNumber] = useState(q.get("number") || "");
  const [email, setEmail] = useState(q.get("email") || "");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const placed = q.get("placed");

  async function find(n = number, e = email) {
    setBusy(true); setError("");
    try { setOrder(await guestApi.track(n.trim(), e.trim())); } catch (x) { setError(errMsg(x)); setOrder(null); }
    setBusy(false);
  }
  useEffect(() => { const n = q.get("number"), e = q.get("email"); if (n && e) find(n, e); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const actions = useMemo(() => (order ? guestActions(order.number, order.contact.email) : null), [order?.number, order?.contact.email]); // eslint-disable-line react-hooks/exhaustive-deps
  const submit = (ev: FormEvent) => { ev.preventDefault(); find(); };

  return (
    <div className="mx-auto max-w-4xl space-y-4 px-3 py-4 sm:px-6 sm:py-6">
      {order && actions ? (
        <>
          <div><button type="button" onClick={() => { setOrder(null); }} className="text-sm font-semibold text-brand hover:underline">← Track another order</button>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Order {order.number}</h1>
            <p className="text-sm text-slate-500">Placed on {orderDate(order.createdAt)} · {order.contact.email}</p></div>
          <OrderDetail order={order} onChange={setOrder} actions={actions} placed={!!placed} invoiceHref={order.invoice ? `/invoice/${order.number}?email=${encodeURIComponent(order.contact.email)}` : undefined} />
          <p className="text-center text-sm text-slate-500">Want to see all your orders in one place? <Link href="/register" className="font-semibold text-brand hover:underline">Create an account</Link> with the same email.</p>
        </>
      ) : (
        <div className="mx-auto max-w-md rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <span className="grid size-12 place-items-center rounded-full bg-[#fdecec] text-brand"><PackageSearch className="size-6" /></span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">Track your order</h1>
          <p className="mt-1 text-sm text-slate-600">Enter the order number from your confirmation email and the email you used when you ordered. No account needed.</p>
          <form onSubmit={submit} className="mt-5 space-y-3">
            <label className="block text-sm font-semibold">Order number<input value={number} onChange={(e) => setNumber(e.target.value)} placeholder="RM-1001" required autoComplete="off" className={inputCls} /></label>
            <label className="block text-sm font-semibold">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" className={inputCls} /></label>
            <ErrorNote message={error} />
            <button disabled={busy} className={`${primaryBtn} w-full py-3`}>{busy ? "Looking…" : "Track order"}</button>
          </form>
          <p className="mt-4 text-center text-sm text-slate-500">Have an account? <Link href="/login?next=/orders" className="font-semibold text-brand hover:underline">Sign in</Link> to see all your orders.</p>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() { return <Suspense fallback={<p className="p-10 text-center text-slate-500">Loading…</p>}><Track /></Suspense>; }
