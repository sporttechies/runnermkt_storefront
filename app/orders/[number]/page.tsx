"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ApiError, customerActions, getToken, storeApi, type Order } from "@/lib/api";
import { orderDate } from "@/components/order-status";
import { OrderDetail } from "@/components/order-detail";
import { errMsg } from "@/components/modal";

function OrderView() {
  const { number } = useParams<{ number: string }>();
  const placed = useSearchParams().get("placed");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const actions = useMemo(() => customerActions(number), [number]);

  useEffect(() => {
    if (!getToken()) { window.location.replace(`/login?next=/orders/${number}`); return; }
    storeApi.order(number).then(setOrder).catch((e) => { if (!(e instanceof ApiError && e.status === 401)) setError(errMsg(e)); });
  }, [number]);

  if (error) return <div className="mx-auto max-w-md px-4 py-20 text-center"><p className="font-semibold">{error}</p><Link href="/orders" className="mt-3 inline-block font-semibold text-brand hover:underline">All my orders</Link></div>;
  if (!order) return <p className="p-10 text-center text-slate-500">Loading…</p>;
  return (
    <div className="mx-auto max-w-4xl space-y-4 px-3 py-4 sm:px-6 sm:py-5">
      <div><Link href="/orders" className="text-sm font-semibold text-brand hover:underline">← My orders</Link>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Order {order.number}</h1>
        <p className="text-sm text-slate-500">Placed on {orderDate(order.createdAt)}</p></div>
      <OrderDetail order={order} onChange={setOrder} actions={actions} placed={!!placed} invoiceHref={order.invoice ? `/invoice/${order.number}` : undefined} />
    </div>
  );
}

export default function OrderPage() { return <Suspense fallback={<p className="p-10 text-center text-slate-500">Loading…</p>}><OrderView /></Suspense>; }
