"use client";

import { FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { ApiError, getToken, saveToken, signOut, storeApi, type Address, type AddressInput, type User } from "@/lib/api";
import { ErrorNote, Modal, Notice, errMsg, ghostBtn, inputCls, primaryBtn } from "@/components/modal";

const blank: AddressInput = { label: "", recipient: "", phone: "", line1: "", line2: "", city: "", region: "", postalCode: "", country: "Kenya", isDefault: false };

function Account() {
  const welcome = useSearchParams().get("welcome");
  const [user, setUser] = useState<User | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [editing, setEditing] = useState<Address | "new" | null>(null);

  const load = useCallback(async () => {
    if (!getToken()) { window.location.replace("/login"); return; }
    try {
      const [me, list] = await Promise.all([storeApi.me(), storeApi.addresses()]);
      setUser(me.user); setPhone(me.phone); setAddresses(list); setLoadError("");
    } catch (e) { if (!(e instanceof ApiError && e.status === 401)) setLoadError(errMsg(e)); }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMsg(""); setErr("");
    const f = new FormData(e.currentTarget);
    try {
      const r = await storeApi.updateProfile({ name: String(f.get("name") || "").trim(), phone: String(f.get("phone") || "").trim() || null });
      setUser(r.user); setPhone(r.phone); setMsg("Saved.");
    } catch (x) { setErr(errMsg(x)); }
  }
  async function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMsg(""); setErr("");
    const form = e.currentTarget; const f = new FormData(form);
    try {
      const r = await storeApi.changePassword(String(f.get("current")), String(f.get("next")));
      if (r.token) saveToken(r.token);
      form.reset(); setMsg("Password changed.");
    } catch (x) { setErr(errMsg(x)); }
  }
  async function resend() {
    setMsg(""); setErr("");
    try { await storeApi.resendVerification(); setMsg("Verification email sent. Check your inbox."); } catch (x) { setErr(errMsg(x)); }
  }
  async function remove(a: Address) {
    if (!confirm("Delete this address?")) return;
    try { await storeApi.deleteAddress(a.id); await load(); } catch (x) { setErr(errMsg(x)); }
  }
  async function makeDefault(a: Address) {
    try { await storeApi.updateAddress(a.id, { isDefault: true }); await load(); } catch (x) { setErr(errMsg(x)); }
  }

  if (loading) return <p className="p-10 text-center text-slate-500">Loading…</p>;
  if (loadError || !user) return <p role="alert" className="mx-auto mt-10 max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">{loadError || "Please sign in."}</p>;

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-extrabold tracking-tight">{welcome ? `Welcome, ${user.name.split(" ")[0]}` : "My account"}</h1><p className="text-sm text-slate-500">{user.email}</p></div>
        <button onClick={() => signOut("/")} className={ghostBtn}>Sign out</button>
      </header>

      {welcome && <Notice message="Your account is ready. We sent you an email to confirm your address." />}
      {!user.emailVerified && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f1dfae] bg-[#fff9e8] px-5 py-4 text-sm text-[#7a5200]">
          <span>Please confirm your email address. Check your inbox for our message.</span>
          <button onClick={resend} className="font-semibold underline">Send it again</button>
        </div>
      )}
      {msg && <Notice message={msg} />}
      <ErrorNote message={err} />

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold">Your details</h2>
        <form onSubmit={saveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">Name<input name="name" defaultValue={user.name} required minLength={2} className={inputCls} /></label>
          <label className="text-sm font-semibold">Phone<input name="phone" defaultValue={phone ?? ""} autoComplete="tel" className={inputCls} /></label>
          <div className="sm:col-span-2"><button className={primaryBtn}>Save details</button></div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Delivery addresses</h2>
          <button onClick={() => setEditing("new")} disabled={addresses.length >= 10} className={`${ghostBtn} inline-flex items-center gap-1.5`}><Plus className="size-4" />Add address</button></div>
        {addresses.length === 0 ? <p className="mt-4 text-sm text-slate-500">No addresses yet. Add one to check out faster.</p> : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {addresses.map((a) => (
              <li key={a.id} className="rounded-xl border border-slate-200 p-4 text-sm">
                <p className="flex items-center gap-2 font-semibold"><MapPin className="size-4 text-slate-400" />{a.label || a.recipient}{a.isDefault && <span className="rounded-full bg-[#e8f4fb] px-2 py-0.5 text-xs font-semibold text-[#007cc2]">Default</span>}</p>
                <p className="mt-2 text-slate-600">{a.recipient}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{[a.city, a.region, a.postalCode].filter(Boolean).join(", ")}<br />{a.country} · {a.phone}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                  <button onClick={() => setEditing(a)} className="inline-flex items-center gap-1 text-[#007cc2] hover:underline"><Pencil className="size-3" />Edit</button>
                  {!a.isDefault && <button onClick={() => makeDefault(a)} className="inline-flex items-center gap-1 text-[#007cc2] hover:underline"><Star className="size-3" />Make default</button>}
                  <button onClick={() => remove(a)} className="inline-flex items-center gap-1 text-red-600 hover:underline"><Trash2 className="size-3" />Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold">Change password</h2>
        <form onSubmit={changePassword} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">Current password<input name="current" type="password" required autoComplete="current-password" className={inputCls} /></label>
          <label className="text-sm font-semibold">New password<input name="next" type="password" required minLength={8} autoComplete="new-password" className={inputCls} /></label>
          <div className="sm:col-span-2"><button className={primaryBtn}>Change password</button></div>
        </form>
      </section>

      {editing && <AddressModal address={editing === "new" ? null : editing} first={addresses.length === 0} defaultName={user.name} defaultPhone={phone ?? ""} onClose={() => setEditing(null)} onSaved={async () => { setEditing(null); await load(); }} />}
    </div>
  );
}

function AddressModal({ address, first, defaultName, defaultPhone, onClose, onSaved }: { address: Address | null; first: boolean; defaultName: string; defaultPhone: string; onClose: () => void; onSaved: () => void }) {
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget); const s = (k: string) => String(f.get(k) || "").trim();
    const body: AddressInput = { label: s("label") || null, recipient: s("recipient"), phone: s("phone"), line1: s("line1"), line2: s("line2") || null, city: s("city"), region: s("region") || null, postalCode: s("postalCode") || null, country: s("country") || "Kenya", isDefault: f.get("isDefault") === "on" } as AddressInput;
    setBusy(true); setError("");
    try { address ? await storeApi.updateAddress(address.id, body) : await storeApi.addAddress(body); onSaved(); } catch (x) { setError(errMsg(x)); setBusy(false); }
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
        {!first && !a?.isDefault && <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2"><input type="checkbox" name="isDefault" className="size-4 accent-[#007cc2]" />Use as my default address</label>}
        <div className="sm:col-span-2"><ErrorNote message={error} /></div>
        <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={onClose} className={ghostBtn}>Cancel</button><button disabled={busy} className={primaryBtn}>{busy ? "Saving…" : "Save address"}</button></div>
      </form>
    </Modal>
  );
}

export default function AccountPage() { return <Suspense fallback={<p className="p-10 text-center text-slate-500">Loading…</p>}><Account /></Suspense>; }
