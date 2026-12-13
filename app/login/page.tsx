"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { getToken, nextPath, storeApi, saveToken } from "@/lib/api";
import { ErrorNote, errMsg, inputCls, primaryBtn } from "@/components/modal";
import { AuthCard } from "@/components/auth-card";
import { GoogleButton } from "@/components/google-button";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (getToken()) window.location.replace(nextPath());
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const r = await storeApi.login(String(f.get("email") || "").trim(), String(f.get("password") || ""));
      saveToken(r.token);
      window.location.replace(nextPath());
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Sign in" subtitle="Welcome back. Sign in to your RunnerMKT account.">
      <GoogleButton />
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold">Email<input name="email" type="email" required autoComplete="email" className={inputCls} /></label>
        <label className="block text-sm font-semibold">Password<input name="password" type="password" required autoComplete="current-password" className={inputCls} /></label>
        <ErrorNote message={error} />
        <button disabled={busy} className={`${primaryBtn} w-full`}>{busy ? "Signing in…" : "Sign in"}</button>
        <p className="text-center text-sm"><Link href="/forgot-password" className="font-semibold text-[#e4222a] hover:underline">Forgot your password?</Link></p>
        <p className="text-center text-sm text-slate-500">New here? <Link href={`/register${typeof window !== "undefined" ? window.location.search : ""}`} className="font-semibold text-[#e4222a] hover:underline">Create an account</Link></p>
      </form>
    </AuthCard>
  );
}
