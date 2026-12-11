"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { getToken, publicApi } from "@/lib/api";

/** Where Paystack sends the customer back to. We ask Paystack what happened before saying anything. */
function Return() {
  const q = useSearchParams();
  const reference = q.get("reference") || q.get("trxref") || "";
  const [state, setState] = useState<{ number: string; paid: boolean } | "error" | null>(null);
  useEffect(() => {
    if (!reference) { setState("error"); return; }
    publicApi.verifyPaystack(reference).then(setState).catch(() => setState("error"));
  }, [reference]);

  if (!state) return <p className="p-10 text-center text-slate-500">Confirming your payment…</p>;
  if (state === "error") return <div className="mx-auto max-w-md px-4 py-20 text-center"><XCircle className="mx-auto size-12 text-red-500" /><h1 className="mt-4 text-2xl font-extrabold">We couldn&apos;t confirm your payment</h1><p className="mt-2 text-slate-600">If money left your account, don&apos;t worry: we&apos;ll match it to your order. You can also track your order to see its status.</p><Link href="/track" className="mt-5 inline-block font-semibold text-brand hover:underline">Track an order</Link></div>;
  const signedIn = typeof window !== "undefined" && !!getToken();
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      {state.paid ? <CheckCircle2 className="mx-auto size-12 text-emerald-600" /> : <XCircle className="mx-auto size-12 text-amber-500" />}
      <h1 className="mt-4 text-2xl font-extrabold">{state.paid ? "Payment received. Thank you!" : "Your payment wasn't completed"}</h1>
      <p className="mt-2 text-slate-600">{state.paid ? `Order ${state.number} is paid and the sellers have been told. We emailed you a receipt.` : `Order ${state.number} is still waiting for payment. You can try again from your order page.`}</p>
      <Link href={signedIn ? `/orders/${state.number}` : `/track?number=${encodeURIComponent(state.number)}`} className="mt-6 inline-block rounded-full bg-brand px-8 py-3 text-sm font-bold text-white hover:bg-brand-dark">{state.paid ? "View my order" : "Back to my order"}</Link>
    </div>
  );
}
export default function PayReturnPage() { return <Suspense fallback={<p className="p-10 text-center text-slate-500">Loading…</p>}><Return /></Suspense>; }
