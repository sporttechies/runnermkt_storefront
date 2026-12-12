"use client";

import { FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ApiError, getToken, saveToken, signOut, storeApi, type User } from "@/lib/api";
import { ErrorNote, Notice, errMsg, ghostBtn, inputCls, primaryBtn } from "@/components/modal";

function Account() {
  const welcome = useSearchParams().get("welcome");
  const [user, setUser] = useState<User | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    if (!getToken()) { window.location.replace("/login"); return; }
    try {
      const me = await storeApi.me();
      setUser(me.user); setPhone(me.phone); setLoadError("");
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

      <Link href="/orders" className="flex items-center justify-between rounded-xl bg-white p-5 font-semibold hover:shadow-md">My orders<span aria-hidden>→</span></Link>

      <section className="rounded-xl bg-white p-6">
        <h2 className="text-lg font-bold">Your details</h2>
        <form onSubmit={saveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">Name<input name="name" defaultValue={user.name} required minLength={2} className={inputCls} /></label>
          <label className="text-sm font-semibold">Phone<input name="phone" defaultValue={phone ?? ""} autoComplete="tel" className={inputCls} /></label>
          <div className="sm:col-span-2"><button className={primaryBtn}>Save details</button></div>
        </form>
      </section>


      <section className="rounded-xl bg-white p-6">
        <h2 className="text-lg font-bold">Change password</h2>
        <form onSubmit={changePassword} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">Current password<input name="current" type="password" required autoComplete="current-password" className={inputCls} /></label>
          <label className="text-sm font-semibold">New password<input name="next" type="password" required minLength={8} autoComplete="new-password" className={inputCls} /></label>
          <div className="sm:col-span-2"><button className={primaryBtn}>Change password</button></div>
        </form>
      </section>

    </div>
  );
}

export default function AccountPage() { return <Suspense fallback={<p className="p-10 text-center text-slate-500">Loading…</p>}><Account /></Suspense>; }
