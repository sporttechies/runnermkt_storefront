"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, X } from "lucide-react";
import { getToken, storeApi } from "@/lib/api";

export type CartItem = { variantId: string; quantity: number };
type Ctx = { coupon: string; setCoupon: (code: string) => void; items: CartItem[]; count: number; ready: boolean; add: (variantId: string, quantity?: number, label?: string) => void; setQuantity: (variantId: string, quantity: number) => void; remove: (variantId: string) => void; clear: () => void };

const KEY = "runnermkt_cart";
const COUPON_KEY = "runnermkt_coupon";
const MAX = 99;
const CartContext = createContext<Ctx | null>(null);

function read(): CartItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((i) => i && typeof i.variantId === "string" && Number.isInteger(i.quantity) && i.quantity > 0).slice(0, 40) : [];
  } catch { return []; }
}
const writeLocal = (items: CartItem[]) => { try { items.length ? localStorage.setItem(KEY, JSON.stringify(items)) : localStorage.removeItem(KEY); } catch { /* private mode */ } };

/**
 * Hybrid cart. Signed-in customers keep their cart on the server, so it follows them to any device.
 * Guests keep theirs in this browser, and it is merged into the account when they sign in.
 * The server re-checks prices and stock whenever the cart is shown or ordered.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [coupon, setCouponState] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef<CartItem[]>([]);
  const synced = useRef(false); // true once this signed-in session has loaded the server cart
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(async () => {
    if (!getToken()) { synced.current = false; latest.current = read(); setItems(latest.current); setReady(true); return; }
    try {
      const local = read();
      const server = local.length ? await storeApi.cartMerge(local) : await storeApi.cartGet();
      if (local.length) writeLocal([]);
      synced.current = true; latest.current = server; setItems(server);
    } catch {
      synced.current = false; latest.current = read(); setItems(latest.current); // offline: keep working from this browser, merge later
    }
    setReady(true);
  }, []);

  useEffect(() => {
    try { setCouponState(localStorage.getItem(COUPON_KEY) || ""); } catch { /* private mode */ }
    load();
    const sync = (e: StorageEvent) => { if (e.key === KEY && !getToken()) { latest.current = read(); setItems(latest.current); } };
    // Coming back to the tab (or another device changed the cart): pick up the saved cart, unless we still have unsaved changes.
    const refresh = () => { if (document.visibilityState === "visible" && getToken() && !saveTimer.current) load(); };
    window.addEventListener("storage", sync);
    window.addEventListener("runnermkt-auth", load);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener("runnermkt-auth", load); document.removeEventListener("visibilitychange", refresh); };
  }, [load]);

  const save = useCallback((next: CartItem[]) => {
    latest.current = next; setItems(next);
    if (getToken() && synced.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        saveTimer.current = undefined;
        storeApi.cartPut(latest.current).catch(() => { synced.current = false; writeLocal(latest.current); });
      }, 300);
    } else writeLocal(next);
  }, []);

  const add = useCallback((variantId: string, quantity = 1, label?: string) => {
    const cur = latest.current.map((i) => ({ ...i }));
    const hit = cur.find((i) => i.variantId === variantId);
    if (hit) hit.quantity = Math.min(MAX, hit.quantity + quantity); else cur.push({ variantId, quantity: Math.min(MAX, quantity) });
    save(cur);
    setToast(label ? `${label} added to your cart` : "Added to your cart");
    clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 4000);
  }, [save]);
  const setQuantity = useCallback((variantId: string, quantity: number) => save(latest.current.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.max(1, Math.min(MAX, quantity)) } : i))), [save]);
  const remove = useCallback((variantId: string) => save(latest.current.filter((i) => i.variantId !== variantId)), [save]);
  const clear = useCallback(() => { save([]); try { localStorage.removeItem(COUPON_KEY); } catch { /* ignore */ } setCouponState(""); }, [save]);
  const setCoupon = useCallback((code: string) => { setCouponState(code); try { code ? localStorage.setItem(COUPON_KEY, code) : localStorage.removeItem(COUPON_KEY); } catch { /* ignore */ } }, []);

  const value = useMemo<Ctx>(() => ({ coupon, setCoupon, items, count: items.reduce((n, i) => n + i.quantity, 0), ready, add, setQuantity, remove, clear }), [coupon, setCoupon, items, ready, add, setQuantity, remove, clear]);
  return (
    <CartContext.Provider value={value}>
      {children}
      {toast && (
        <div role="status" className="fixed inset-x-3 bottom-4 z-[80] mx-auto flex max-w-md items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-2xl">
          <CheckCircle2 className="size-5 shrink-0 text-[#4ade80]" />
          <span className="min-w-0 flex-1 truncate">{toast}</span>
          <Link href="/cart" onClick={() => setToast(null)} className="shrink-0 font-bold text-white underline">View cart</Link>
          <button type="button" aria-label="Dismiss" onClick={() => setToast(null)} className="shrink-0 text-white/60 hover:text-white"><X className="size-4" /></button>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart(): Ctx {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart needs CartProvider");
  return c;
}
