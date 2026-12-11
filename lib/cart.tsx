"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, X } from "lucide-react";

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

/** The shopping cart lives in this browser; the server re-checks prices and stock whenever it is shown or ordered. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [coupon, setCouponState] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setItems(read()); setReady(true);
    try { setCouponState(localStorage.getItem(COUPON_KEY) || ""); } catch { /* private mode */ }
    const sync = (e: StorageEvent) => e.key === KEY && setItems(read());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const save = useCallback((next: CartItem[]) => { setItems(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ } }, []);

  const add = useCallback((variantId: string, quantity = 1, label?: string) => {
    const cur = read();
    const hit = cur.find((i) => i.variantId === variantId);
    if (hit) hit.quantity = Math.min(MAX, hit.quantity + quantity); else cur.push({ variantId, quantity: Math.min(MAX, quantity) });
    save(cur);
    setToast(label ? `${label} added to your cart` : "Added to your cart");
    clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 4000);
  }, [save]);
  const setQuantity = useCallback((variantId: string, quantity: number) => save(read().map((i) => (i.variantId === variantId ? { ...i, quantity: Math.max(1, Math.min(MAX, quantity)) } : i))), [save]);
  const remove = useCallback((variantId: string) => save(read().filter((i) => i.variantId !== variantId)), [save]);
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
