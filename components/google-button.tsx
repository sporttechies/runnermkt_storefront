"use client";

import { useEffect, useRef, useState } from "react";
import { nextPath, saveToken, storeApi } from "@/lib/api";
import { ErrorNote, errMsg } from "@/components/modal";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

type Gsi = { accounts: { id: { initialize: (o: Record<string, unknown>) => void; renderButton: (el: HTMLElement, o: Record<string, unknown>) => void } } };
declare global { interface Window { google?: Gsi } }

let loading: Promise<void> | null = null;
const loadGsi = () => (loading ??= new Promise<void>((res, rej) => {
  if (window.google?.accounts) return res();
  const s = document.createElement("script");
  s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.defer = true;
  s.onload = () => res(); s.onerror = () => { loading = null; rej(new Error("load")); };
  document.head.appendChild(s);
}));

/** "Continue with Google". Shows nothing until a Google client ID is set up, so the pages work either way. */
export function GoogleButton({ after }: { after?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID) return;
    let live = true;
    loadGsi().then(() => {
      if (!live || !box.current || !window.google) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: async (resp: { credential?: string }) => {
          setError("");
          try {
            const r = await storeApi.google(resp.credential || "");
            saveToken(r.token);
            window.location.replace(after ?? nextPath(r.created ? "/account?welcome=1" : "/"));
          } catch (e) { setError(errMsg(e)); }
        },
      });
      window.google.accounts.id.renderButton(box.current, { type: "standard", theme: "outline", size: "large", text: "continue_with", shape: "pill", width: Math.min(340, box.current.clientWidth || 340) });
    }).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [after]);

  if (!CLIENT_ID) return null;
  return (
    <div className="mb-5 space-y-3">
      <div ref={box} className="flex min-h-[44px] justify-center" />
      {failed && <p className="text-center text-xs text-slate-500">Google sign-in could not load. Use your email and password instead.</p>}
      <ErrorNote message={error} />
      <div className="flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" /></div>
    </div>
  );
}
