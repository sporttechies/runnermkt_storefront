import Link from "next/link";
import type { ReactNode } from "react";

export function AuthCard({ title, subtitle, children, back }: { title: string; subtitle?: string; children: ReactNode; back?: boolean }) {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 py-10">
      <div className="w-full max-w-sm space-y-4 rounded-xl bg-white p-8 shadow-sm">
        <div>
          <Link href="/" aria-label="RunnerMKT home">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo.png" alt="RunnerMKT" className="h-9 w-auto" /></Link>
          <h1 className="mt-1 text-2xl font-bold">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        </div>
        {children}
        {back && <p className="text-center text-sm"><Link href="/login" className="font-semibold text-[#e4222a] hover:underline">Back to sign in</Link></p>}
      </div>
    </div>
  );
}
