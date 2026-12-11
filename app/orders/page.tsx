"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";
import { ApiError, getToken, storeApi, type Order } from "@/lib/api";
import { formatMoney, thumb } from "@/lib/format";
import { OrderStatus, orderDate } from "@/components/order-status";
import { errMsg } from "@/components/modal";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!getToken()) { window.location.replace("/login?next=/orders"); return; }
    storeApi.orders().then(setOrders).catch((e) => { if (!(e instanceof ApiError && e.status === 401)) setError(errMsg(e)); });
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-3 py-4 sm:px-6 sm:py-5">
      <h1 className="mb-4 text-2xl font-extrabold tracking-tight">My orders</h1>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {!orders && !error && <p className="p-10 text-center text-slate-500">Loading…</p>}
      {orders && orders.length === 0 && (
        <div className="rounded-xl bg-white px-6 py-16 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-slate-100 text-slate-400"><Package className="size-8" /></span>
          <p className="mt-4 font-semibold">You haven&apos;t ordered anything yet.</p>
          <Link href="/products" className="mt-4 inline-block rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-dark">Start shopping</Link>
        </div>
      )}
      <ul className="space-y-3">
        {orders?.map((o) => {
          const items = o.sellerOrders.flatMap((s) => s.items);
          return (
            <li key={o.id}>
              <Link href={`/orders/${o.number}`} className="block rounded-xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,.06)] transition hover:shadow-md sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">Order {o.number}</p>
                  <p className="text-sm text-slate-500">{orderDate(o.createdAt)}</p>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  {items.slice(0, 4).map((i) => (
                    <span key={i.id} className="size-14 overflow-hidden rounded-lg border border-slate-100 bg-white">
                      {i.imageUrl
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img src={thumb(i.imageUrl, 120)} alt="" className="size-full object-contain p-0.5" />
                        : null}
                    </span>
                  ))}
                  {items.length > 4 && <span className="text-sm text-slate-500">+{items.length - 4} more</span>}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="flex flex-wrap gap-1.5">{o.paymentMethod !== "cod" && o.paymentStatus === "unpaid" && o.sellerOrders.some((s) => s.status !== "cancelled") && <span className="inline-block rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-800">Awaiting payment</span>}{o.sellerOrders.map((s) => <OrderStatus key={s.id} status={s.status} />)}</span>
                  <span className="font-bold">{formatMoney(o.totalCents, o.currency)}</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
