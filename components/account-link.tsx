"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import { getToken } from "@/lib/api";

/** "Sign in" or "My account", depending on whether this browser holds a session. */
export function AccountLink({ className = "" }: { className?: string }) {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    const read = () => setSignedIn(!!getToken());
    read();
    window.addEventListener("runnermkt-auth", read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener("runnermkt-auth", read); window.removeEventListener("storage", read); };
  }, []);
  return (
    <Link href={signedIn ? "/account" : "/login"} className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#102331] hover:bg-slate-100 ${className}`}>
      <User className="size-[18px]" /><span className="hidden sm:inline">{signedIn === null ? "Account" : signedIn ? "My account" : "Sign in"}</span>
    </Link>
  );
}
