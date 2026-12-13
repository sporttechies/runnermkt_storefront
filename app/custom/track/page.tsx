"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";
import { customApi, type CustomRequest } from "@/lib/api";
import { ErrorNote, errMsg, inputCls, primaryBtn } from "@/components/modal";
import { formatMoney } from "@/lib/format";

const STEPS = [["new", "Received"], ["contacted", "We are in touch with you"], ["confirmed", "Price and design confirmed"], ["in_progress", "Being made"], ["ready", "Ready"], ["completed", "Delivered"]] as const;
const AT: Record<string, number> = { new: 0, contacted: 1, with_seller: 1, quoted: 1, confirmed: 2, in_progress: 3, ready: 4, completed: 5 }; // pricing with the seller happens behind the scenes

function Track() {
  const q = useSearchParams();
  const [number, setNumber] = useState(q.get("number") || "");
  const [email, setEmail] = useState(q.get("email") || "");
  const [r, setR] = useState<CustomRequest | null>(null);
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);

  async function find(n = number, e = email) {
    setBusy(true); setError("");
    try { setR(await customApi.track(n.trim(), e.trim())); } catch (x) { setError(errMsg(x)); setR(null); }
    setBusy(false);
  }
  useEffect(() => { if (q.get("number") && q.get("email")) find(q.get("number")!, q.get("email")!); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const submit = (ev: FormEvent) => { ev.preventDefault(); find(); };
  const at = r ? (AT[r.status] ?? -1) : -1;

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:py-12">
      <h1 className="text-2xl font-extrabold">Follow your custom request</h1>
      <form onSubmit={submit} className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label className="block text-sm font-semibold">Request number<input value={number} onChange={(e) => setNumber(e.target.value)} required placeholder="CR-ABC123" className={inputCls} /></label>
        <label className="block text-sm font-semibold">Email you used<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputCls} /></label>
        {error && <ErrorNote message={error} />}
        <button disabled={busy} className={primaryBtn}>{busy ? "Looking…" : "Find my request"}</button>
      </form>

      {r && (
        <section className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{r.number}</p>
            <h2 className="mt-1 text-xl font-extrabold">{r.status === "cancelled" ? "Cancelled" : r.statusLabel}</h2>
            <p className="text-sm text-slate-600">{r.itemLabel} x {r.quantity}{r.priceCents != null && <> · Price: <strong>{formatMoney(r.priceCents, "KES")}</strong></>}</p>
          </div>
          {r.status !== "cancelled" && (
            <ol className="space-y-2">
              {STEPS.map(([s, label], i) => (
                <li key={s} className={`flex items-center gap-3 text-sm ${i <= at ? "font-semibold text-slate-900" : "text-slate-400"}`}>
                  <span className={`grid size-6 shrink-0 place-items-center rounded-full ${i <= at ? "bg-[#12a150] text-white" : "bg-slate-100"}`}>{i <= at ? <Check className="size-4" /> : i + 1}</span>{label}
                </li>
              ))}
            </ol>
          )}
          {["confirmed", "in_progress"].includes(r.status) && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">Expected to be ready in about <strong>{r.estimatedDays} days</strong>.</p>}
          {r.message && <div className="rounded-xl border-l-4 border-[#12a150] bg-slate-50 p-3 text-sm"><p className="mb-1 text-xs font-bold uppercase text-slate-500">Message from RunnerMKT</p><p className="whitespace-pre-wrap">{r.message}</p></div>}
          <div>
            <p className="mb-1 text-xs font-bold uppercase text-slate-500">What you asked for</p>
            <p className="whitespace-pre-wrap text-sm text-slate-700">{r.description}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {r.imageUrl && <img src={r.imageUrl} alt="Your design" className="mt-3 max-h-56 rounded-xl border border-slate-200" />}
          </div>
        </section>
      )}
      <p className="mt-6 text-center text-sm text-slate-500">Want another piece? <Link href="/custom" className="font-semibold text-[#e4222a] hover:underline">Make a new request</Link></p>
    </div>
  );
}
export default function Page() { return <Suspense><Track /></Suspense>; }
