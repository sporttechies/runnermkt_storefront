"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getToken, storeApi } from "@/lib/api";

// Signed-in customers keep their wishlist on the server (so it follows them to any device).
// Guests keep theirs in this browser; it is merged into the account when they sign in.
const KEY = "runnermkt_wishlist";
type Ctx = { ids: string[]; has: (id: string) => boolean; toggle: (id: string) => void; count: number; ready: boolean };
const WishContext = createContext<Ctx | null>(null);

const readLocal = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 200) : []; } catch { return []; } };
const writeLocal = (ids: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* private mode */ } };

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  const load = useCallback(async () => {
    if (!getToken()) { setIds(readLocal()); setReady(true); return; }
    try {
      const local = readLocal();
      const server = local.length ? await storeApi.wishlistMerge(local) : await storeApi.wishlistIds();
      if (local.length) writeLocal([]);
      setIds(server);
    } catch { setIds([]); }
    setReady(true);
  }, []);
  useEffect(() => {
    load();
    window.addEventListener("runnermkt-auth", load);
    return () => window.removeEventListener("runnermkt-auth", load);
  }, [load]);

  const toggle = useCallback((id: string) => {
    setIds((cur) => {
      const on = cur.includes(id);
      const next = on ? cur.filter((x) => x !== id) : [id, ...cur];
      if (getToken()) (on ? storeApi.wishlistRemove(id) : storeApi.wishlistAdd(id)).catch(() => setIds(cur));
      else writeLocal(next);
      return next;
    });
  }, []);

  const value = useMemo<Ctx>(() => ({ ids, has: (id) => ids.includes(id), toggle, count: ids.length, ready }), [ids, toggle, ready]);
  return <WishContext.Provider value={value}>{children}</WishContext.Provider>;
}

export function useWishlist(): Ctx {
  const c = useContext(WishContext);
  if (!c) throw new Error("useWishlist needs WishlistProvider");
  return c;
}
