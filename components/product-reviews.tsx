"use client";

import { useState } from "react";
import { publicApi, type ReviewRow } from "@/lib/api";
import { Stars } from "@/components/stars";
import { orderDate } from "@/components/order-status";

type Summary = { avg: number | null; count: number; counts: number[] };

/** Ratings summary and the written reviews. Only people who received the product can review it (from their order). */
export function ProductReviews({ slug, rating, initial }: { slug: string; rating: Summary; initial: ReviewRow[] }) {
  const [rows, setRows] = useState(initial);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(rating.count > initial.length);
  const [busy, setBusy] = useState(false);

  async function loadMore() {
    setBusy(true);
    try {
      const r = await publicApi.reviews(slug, page + 1);
      setRows((cur) => [...cur, ...r.data]); setPage(page + 1); setMore(r.page < r.pages);
    } catch { /* leave the button for another try */ }
    setBusy(false);
  }

  return (
    <section id="reviews" className="mt-14 scroll-mt-40">
      <h2 className="text-2xl font-extrabold tracking-tight">Customer reviews</h2>
      {rating.count === 0 || rating.avg == null ? (
        <p className="mt-3 rounded-xl bg-white p-6 text-slate-600">No reviews yet. People who buy this product can review it from their order.</p>
      ) : (
        <div className="mt-4 grid gap-6 lg:grid-cols-[280px_1fr]">
          <div className="h-fit rounded-xl bg-white p-5">
            <p className="text-4xl font-extrabold">{rating.avg.toFixed(1)}<span className="text-lg font-semibold text-slate-400"> / 5</span></p>
            <Stars value={rating.avg} size="size-5" />
            <p className="mt-1 text-sm text-slate-500">{rating.count} review{rating.count === 1 ? "" : "s"}</p>
            <ul className="mt-4 space-y-1.5 text-sm">
              {[5, 4, 3, 2, 1].map((n) => (
                <li key={n} className="flex items-center gap-2"><span className="w-3 text-slate-600">{n}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-[#f5a623]" style={{ width: `${(rating.counts[n - 1] / rating.count) * 100}%` }} /></span>
                  <span className="w-6 text-right text-slate-500">{rating.counts[n - 1]}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <ul className="space-y-3">
              {rows.map((r) => (
                <li key={r.id} className="rounded-xl bg-white p-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><Stars value={r.rating} /><span className="font-semibold">{r.title}</span></div>
                  {r.body && <p className="mt-2 whitespace-pre-wrap text-slate-700">{r.body}</p>}
                  <p className="mt-2 text-xs text-slate-500">{r.author} · {orderDate(r.createdAt)} · <span className="font-semibold text-leaf-dark">Verified purchase</span></p>
                  {r.reply && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700"><span className="font-semibold">Reply from the seller:</span> {r.reply}</p>}
                </li>
              ))}
            </ul>
            {more && <button type="button" disabled={busy} onClick={loadMore} className="mt-4 rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-bold hover:bg-slate-50 disabled:opacity-60">{busy ? "Loading…" : "Show more reviews"}</button>}
          </div>
        </div>
      )}
    </section>
  );
}
