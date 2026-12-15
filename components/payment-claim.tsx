"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { InvoiceClaim, Order, OrderActions } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { ErrorNote, errMsg, ghostBtn, inputCls, primaryBtn } from "@/components/modal";

const HOW = { mpesa: "M-Pesa", bank: "Bank transfer" } as const;

/** After paying an invoice, the customer tells us how they paid and the code / slip number, and the admin gets it. */
export function PaymentClaim({ order, actions, onChange }: { order: Order; actions: OrderActions; onChange: (o: Order) => void }) {
  const inv = order.invoice;
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [f, setF] = useState<InvoiceClaim>({ method: inv?.claimMethod || "mpesa", reference: inv?.customerReference || "", amount: inv?.claimAmountCents ? String(inv.claimAmountCents / 100) : "", payer: inv?.claimPayer || "" });
  if (order.paymentMethod !== "invoice" || order.paymentStatus === "paid" || !inv) return null;
  const due = inv.amountCents ?? order.totalCents;
  const sent = !!inv.reportedAt && !editing;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try { onChange(await actions.claimInvoice({ ...f, reference: f.reference.trim(), amount: f.amount?.trim() || undefined, payer: f.payer?.trim() || undefined })); setEditing(false); }
    catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  }

  if (sent) return (
    <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
      <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="size-4" />Thanks! We have your payment details and will confirm shortly.</p>
      <p className="mt-1 text-emerald-800">{inv.claimMethod ? `${HOW[inv.claimMethod]} · ` : ""}Code <span className="font-semibold">{inv.customerReference}</span>{inv.claimAmountCents ? ` · ${formatMoney(inv.claimAmountCents, order.currency)}` : ""}</p>
      <button type="button" onClick={() => setEditing(true)} className="mt-2 font-semibold underline">Something wrong? Change these details</button>
    </div>
  );
  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-slate-200 p-4 text-sm">
      <p className="text-base font-bold">Already paid? Tell us</p>
      <p className="text-slate-600">Send us your payment code so we can match it and start on your order. It takes a minute.</p>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">How did you pay?</legend>
        {(["mpesa", "bank"] as const).map((m) => (
          <label key={m} className={`cursor-pointer rounded-full border px-4 py-2 font-semibold ${f.method === m ? "border-brand bg-brand/10 text-brand" : "border-slate-200 text-slate-600"}`}>
            <input type="radio" name="method" value={m} checked={f.method === m} onChange={() => setF({ ...f, method: m })} className="sr-only" />{HOW[m]}
          </label>
        ))}
      </fieldset>
      <label className="block font-semibold">{f.method === "mpesa" ? "M-Pesa confirmation code" : "Bank slip or transaction number"}
        <input value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} required minLength={3} maxLength={120} autoCapitalize={f.method === "mpesa" ? "characters" : "off"} placeholder={f.method === "mpesa" ? "For example SHK7XY12AB" : "Number on your slip or app"} className={inputCls} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block font-semibold">Amount you paid <span className="font-normal text-slate-400">({order.currency}, optional)</span>
          <input value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} inputMode="decimal" placeholder={String(due / 100)} className={inputCls} /></label>
        <label className="block font-semibold">{f.method === "mpesa" ? "Phone you paid from" : "Name on the account"} <span className="font-normal text-slate-400">(optional)</span>
          <input value={f.payer} onChange={(e) => setF({ ...f, payer: e.target.value })} maxLength={80} className={inputCls} /></label>
      </div>
      <ErrorNote message={error} />
      <div className="flex flex-wrap gap-2"><button disabled={busy} className={primaryBtn}>{busy ? "Sending…" : "Send payment details"}</button>{editing && <button type="button" onClick={() => setEditing(false)} className={ghostBtn}>Cancel</button>}</div>
    </form>
  );
}
