"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { nextPath, saveToken, storeApi } from "@/lib/api";
import { AuthCard } from "@/components/auth-card";
import { GoogleButton } from "@/components/google-button";
import { ErrorNote, errMsg, inputCls, primaryBtn } from "@/components/modal";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4100"}/api/public/site-status`).then((r) => r.json()).then((s) => setPaused(s?.registrations?.customers === false)).catch(() => {});
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError("");
    try {
      const r = await storeApi.register({ name: String(f.get("name") || "").trim(), email: String(f.get("email") || "").trim(), password: String(f.get("password") || ""), phone: String(f.get("phone") || "").trim() || null });
      saveToken(r.token);
      window.location.replace(nextPath("/account?welcome=1"));
    } catch (err) { setError(errMsg(err)); setBusy(false); }
  }
  return (
    <AuthCard title="Create your account" subtitle="Save your delivery addresses and check out faster.">
      <GoogleButton />
      <form onSubmit={submit} className="space-y-4">
        {paused && <p role="status" className="rounded-xl border border-[#f1dfae] bg-[#fff9e8] px-4 py-3 text-sm font-medium text-[#7a5200]">New accounts are paused right now. Please check back soon.</p>}
        <label className="block text-sm font-semibold">Your name<input name="name" required minLength={2} autoComplete="name" className={inputCls} /></label>
        <label className="block text-sm font-semibold">Email<input name="email" type="email" required autoComplete="email" className={inputCls} /></label>
        <label className="block text-sm font-semibold">Phone <span className="font-normal text-slate-400">(optional, for delivery)</span><input name="phone" autoComplete="tel" className={inputCls} /></label>
        <label className="block text-sm font-semibold">Password<input name="password" type="password" required minLength={8} autoComplete="new-password" className={inputCls} /><span className="mt-1 block text-xs font-normal text-slate-500">At least 8 characters.</span></label>
        <ErrorNote message={error} />
        <button disabled={busy} className={`${primaryBtn} w-full`}>{busy ? "Creating…" : "Create account"}</button>
        <p className="text-center text-sm text-slate-500">Already have an account? <Link href="/login" className="font-semibold text-[#e4222a] hover:underline">Sign in</Link></p>
      </form>
    </AuthCard>
  );
}
