"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Dumbbell, Heart, LogIn, Menu, Package, PackageSearch, ShoppingCart, Star, Tag, User, UserPlus, X } from "lucide-react";
import { categoryIcon } from "@/lib/category-icon";
import { getToken, signOut } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { SearchBox } from "@/components/search-box";
import { Scroller } from "@/components/scroller";

type Cat = { slug: string; name: string };

function useSignedIn() {
  const [v, setV] = useState<boolean | null>(null);
  useEffect(() => {
    const read = () => setV(!!getToken());
    read();
    window.addEventListener("runnermkt-auth", read); window.addEventListener("storage", read);
    return () => { window.removeEventListener("runnermkt-auth", read); window.removeEventListener("storage", read); };
  }, []);
  return v;
}

function AccountMenu() {
  const signedIn = useSignedIn();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  const item = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-slate-100";
  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu" className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[15px] font-medium hover:bg-slate-100">
        <User className="size-6" /><span className="hidden lg:inline">Account</span><ChevronDown className={`hidden size-4 transition lg:block ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          {signedIn ? (
            <>
              <Link role="menuitem" href="/account" onClick={() => setOpen(false)} className={item}><User className="size-4" />My account</Link>
              <Link role="menuitem" href="/orders" onClick={() => setOpen(false)} className={item}><Package className="size-4" />My orders</Link>
              <Link role="menuitem" href="/wishlist" onClick={() => setOpen(false)} className={item}><Heart className="size-4" />Wishlist</Link>
              <button role="menuitem" onClick={() => signOut("/")} className={`${item} w-full text-left text-brand`}><LogIn className="size-4" />Sign out</button>
            </>
          ) : (
            <>
              <Link role="menuitem" href="/login" onClick={() => setOpen(false)} className="mb-1 block rounded-lg bg-brand px-3 py-2.5 text-center text-sm font-bold uppercase tracking-wide text-white hover:bg-brand-dark">Sign in</Link>
              <Link role="menuitem" href="/register" onClick={() => setOpen(false)} className={item}><UserPlus className="size-4" />Create an account</Link>
              <Link role="menuitem" href="/track" onClick={() => setOpen(false)} className={item}><PackageSearch className="size-4" />Track an order</Link>
              <Link role="menuitem" href="/wishlist" onClick={() => setOpen(false)} className={item}><Heart className="size-4" />Wishlist</Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function WishLink() {
  const { count } = useWishlist();
  return (
    <Link href="/wishlist" aria-label={`Wishlist, ${count} item${count === 1 ? "" : "s"}`} className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 text-[15px] font-medium hover:bg-slate-100 sm:inline-flex">
      <span className="relative"><Heart className="size-6" />{count > 0 && <span className="absolute -right-2 -top-2 grid min-w-5 place-items-center rounded-full bg-slate-800 px-1 text-[11px] font-bold leading-5 text-white">{count > 99 ? "99+" : count}</span>}</span>
      <span className="hidden lg:inline">Wishlist</span>
    </Link>
  );
}

function CartLink() {
  const { count } = useCart();
  return (
    <Link href="/cart" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[15px] font-medium hover:bg-slate-100">
      <span className="relative"><ShoppingCart className="size-6" />{count > 0 && <span className="absolute -right-2 -top-2 grid min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold leading-5 text-white">{count > 99 ? "99+" : count}</span>}</span>
      <span className="hidden lg:inline">Cart</span>
    </Link>
  );
}

export function SiteHeader({ categories, vendorUrl }: { categories: Cat[]; vendorUrl: string }) {
  const [drawer, setDrawer] = useState(false);
  // The thin bar above the header can be closed; we remember it for next time.
  const [topBarClosed, setTopBarClosed] = useState(false);
  useEffect(() => { try { setTopBarClosed(localStorage.getItem("runnermkt_topbar") === "closed"); } catch { /* private mode */ } }, []);
  const closeTopBar = () => { setTopBarClosed(true); try { localStorage.setItem("runnermkt_topbar", "closed"); } catch { /* private mode */ } };
  useEffect(() => {
    if (!drawer) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [drawer]);

  return (
    <header className="sticky top-0 z-40 bg-white print:hidden shadow-[0_1px_4px_rgba(0,0,0,.1)]">
      {!topBarClosed && <div className="relative hidden border-b border-slate-100 bg-[#f7f7f7] md:block">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-1.5 pr-12 text-[13px] sm:px-6 sm:pr-14">
          <a href={`${vendorUrl}/register`} className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline"><Star className="size-4 fill-brand" />Sell on RunnerMKT</a>
          <span className="text-slate-500">Sports gear from independent sellers, all in one place</span>
          <a href={vendorUrl} className="font-medium text-slate-600 hover:text-brand">Seller sign-in</a>
        </div>
        <button type="button" onClick={closeTopBar} aria-label="Close this bar" title="Close" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 sm:right-5"><X className="size-4" /></button>
      </div>}
      <div className="mx-auto flex max-w-[1280px] items-center gap-2 px-3 py-2.5 sm:gap-5 sm:px-6">
        <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className="rounded-lg p-2 hover:bg-slate-100"><Menu className="size-6" /></button>
        <Link href="/" aria-label="RunnerMKT home" className="shrink-0">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo.png" alt="RunnerMKT" className="h-8 w-auto sm:h-10" /></Link>
        <SearchBox className="mx-auto hidden max-w-2xl flex-1 md:flex" />
        <span className="flex-1 md:hidden" />
        <nav aria-label="Account" className="flex items-center gap-1">
          <AccountMenu />
          <WishLink />
          <CartLink />
        </nav>
      </div>
      <div className="px-3 pb-2.5 md:hidden"><SearchBox /></div>
      {categories.length > 0 && (
        <nav aria-label="Categories" className="hidden border-t border-slate-100 md:block">
          <div className="mx-auto max-w-[1280px] px-6 py-1">
            <Scroller className="gap-1" step={0.6}>
              <Link href="/products" className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-[15px] font-medium hover:bg-slate-100 hover:text-brand"><Tag className="size-5 text-slate-500" />All products</Link>
              {categories.map((c) => { const I = categoryIcon(c.name); return <Link key={c.slug} href={`/products?category=${c.slug}`} className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-[15px] font-medium hover:bg-slate-100 hover:text-brand"><I className="size-5 text-slate-500" />{c.name}</Link>; })}
            </Scroller>
          </div>
        </nav>
      )}

      {drawer && (
        <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="absolute inset-0 bg-black/50" />
          <aside className="absolute inset-y-0 left-0 flex w-[84%] max-w-sm flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="RunnerMKT" className="h-8 w-auto" />
              <button type="button" onClick={() => setDrawer(false)} aria-label="Close" className="rounded-lg p-2 hover:bg-slate-100"><X className="size-5" /></button>
            </div>
            <p className="px-5 pb-1 pt-4 text-xs font-bold uppercase tracking-wider text-slate-400">Shop</p>
            <ul className="px-2">
              <li><Link href="/products" onClick={() => setDrawer(false)} className="flex items-center gap-3 rounded-lg px-3 py-3 font-medium hover:bg-slate-100"><Tag className="size-5 text-slate-500" />All products</Link></li>
              <li><Link href="/products?onSale=1" onClick={() => setDrawer(false)} className="flex items-center gap-3 rounded-lg px-3 py-3 font-medium text-brand hover:bg-slate-100"><Star className="size-5" />Deals</Link></li>
              {categories.map((c) => { const I = categoryIcon(c.name); return <li key={c.slug}><Link href={`/products?category=${c.slug}`} onClick={() => setDrawer(false)} className="flex items-center gap-3 rounded-lg px-3 py-3 font-medium hover:bg-slate-100"><I className="size-5 text-slate-500" />{c.name}</Link></li>; })}
            </ul>
            <p className="px-5 pb-1 pt-5 text-xs font-bold uppercase tracking-wider text-slate-400">More</p>
            <ul className="px-2 pb-6">
              <li><Link href="/orders" onClick={() => setDrawer(false)} className="flex items-center gap-3 rounded-lg px-3 py-3 font-medium hover:bg-slate-100"><Package className="size-5 text-slate-500" />My orders</Link></li>
              <li><Link href="/track" onClick={() => setDrawer(false)} className="flex items-center gap-3 rounded-lg px-3 py-3 font-medium hover:bg-slate-100"><PackageSearch className="size-5 text-slate-500" />Track an order</Link></li>
              <li><Link href="/wishlist" onClick={() => setDrawer(false)} className="flex items-center gap-3 rounded-lg px-3 py-3 font-medium hover:bg-slate-100"><Heart className="size-5 text-slate-500" />Wishlist</Link></li>
              <li><Link href="/account" onClick={() => setDrawer(false)} className="flex items-center gap-3 rounded-lg px-3 py-3 font-medium hover:bg-slate-100"><User className="size-5 text-slate-500" />My account</Link></li>
              <li><a href={`${vendorUrl}/register`} className="flex items-center gap-3 rounded-lg px-3 py-3 font-medium hover:bg-slate-100"><Dumbbell className="size-5 text-slate-500" />Sell on RunnerMKT</a></li>
            </ul>
          </aside>
        </div>
      )}
    </header>
  );
}
