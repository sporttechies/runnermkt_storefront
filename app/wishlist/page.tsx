"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { publicApi } from "@/lib/api";
import type { Card } from "@/lib/server-api";
import { useWishlist } from "@/lib/wishlist";
import { ProductGrid } from "@/components/product-card";
import { getToken } from "@/lib/api";

export default function WishlistPage() {
  const { ids, ready } = useWishlist();
  const [cards, setCards] = useState<Card[] | null>(null);
  const key = ids.join(",");

  useEffect(() => {
    if (!ready) return;
    if (ids.length === 0) { setCards([]); return; }
    publicApi.byIds(ids).then((r) => setCards(ids.map((id) => r.data.find((c) => c.id === id)).filter(Boolean) as Card[])).catch(() => setCards([]));
  }, [key, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready || cards === null) return <p className="p-10 text-center text-slate-500">Loading…</p>;
  return (
    <div className="mx-auto max-w-[1280px] px-3 py-4 sm:px-6 sm:py-5">
      <h1 className="mb-4 text-2xl font-extrabold tracking-tight">Wishlist <span className="text-base font-normal text-slate-500">({cards.length})</span></h1>
      {cards.length === 0 ? (
        <div className="mx-auto max-w-md py-16 text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-white text-slate-400 shadow-sm"><Heart className="size-9" /></span>
          <h2 className="mt-5 text-xl font-extrabold">Your wishlist is empty</h2>
          <p className="mt-2 text-slate-600">Tap the heart on any product to save it here.</p>
          <Link href="/products" className="mt-6 inline-block rounded-full bg-brand px-8 py-3 text-sm font-bold text-white hover:bg-brand-dark">Start shopping</Link>
        </div>
      ) : (
        <>
          <ProductGrid items={cards} />
          {!getToken() && <p className="mt-6 text-center text-sm text-slate-500">This list is saved on this device. <Link href="/login?next=/wishlist" className="font-semibold text-brand hover:underline">Sign in</Link> to keep it everywhere.</p>}
        </>
      )}
    </div>
  );
}
