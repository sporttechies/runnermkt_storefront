"use client";

import { FormEvent, useState } from "react";
import { storeApi, type Address, type AddressInput } from "@/lib/api";
import { ErrorNote, Modal, errMsg, ghostBtn, inputCls, primaryBtn } from "@/components/modal";

export function AddressModal({ address, first, defaultName, defaultPhone, onClose, onSaved }: { address: Address | null; first: boolean; defaultName: string; defaultPhone: string; onClose: () => void; onSaved: (saved: Address) => void }) {
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget); const s = (k: string) => String(f.get(k) || "").trim();
    const body: AddressInput = { label: s("label") || null, recipient: s("recipient"), phone: s("phone"), line1: s("line1"), line2: s("line2") || null, city: s("city"), region: s("region") || null, postalCode: s("postalCode") || null, country: s("country") || "Kenya", isDefault: f.get("isDefault") === "on" } as AddressInput;
    setBusy(true); setError("");
    try { const saved = address ? await storeApi.updateAddress(address.id, body) : await storeApi.addAddress(body); onSaved(saved); } catch (x) { setError(errMsg(x)); setBusy(false); }
  }
  const a = address;
  return (
    <Modal title={a ? "Edit address" : "Add address"} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold sm:col-span-2">Label <span className="font-normal text-slate-400">(Home, Work…)</span><input name="label" defaultValue={a?.label ?? ""} className={inputCls} /></label>
        <label className="text-sm font-semibold">Recipient<input name="recipient" required defaultValue={a?.recipient ?? defaultName} className={inputCls} /></label>
        <label className="text-sm font-semibold">Phone<input name="phone" required defaultValue={a?.phone ?? defaultPhone} className={inputCls} /></label>
        <label className="text-sm font-semibold sm:col-span-2">Address<input name="line1" required defaultValue={a?.line1 ?? ""} className={inputCls} /></label>
        <label className="text-sm font-semibold sm:col-span-2">Apartment, estate <span className="font-normal text-slate-400">(optional)</span><input name="line2" defaultValue={a?.line2 ?? ""} className={inputCls} /></label>
        <label className="text-sm font-semibold">Town or city<input name="city" required defaultValue={a?.city ?? ""} className={inputCls} /></label>
        <label className="text-sm font-semibold">County or region<input name="region" defaultValue={a?.region ?? ""} className={inputCls} /></label>
        <label className="text-sm font-semibold">Postal code<input name="postalCode" defaultValue={a?.postalCode ?? ""} className={inputCls} /></label>
        <label className="text-sm font-semibold">Country<input name="country" required defaultValue={a?.country ?? "Kenya"} className={inputCls} /></label>
        {!first && !a?.isDefault && <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2"><input type="checkbox" name="isDefault" className="size-4 accent-[#e4222a]" />Use as my default address</label>}
        <div className="sm:col-span-2"><ErrorNote message={error} /></div>
        <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={onClose} className={ghostBtn}>Cancel</button><button disabled={busy} className={primaryBtn}>{busy ? "Saving…" : "Save address"}</button></div>
      </form>
    </Modal>
  );
}

