"use client";

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

/** The product filters: a normal sidebar on big screens, and on phones a "Filters" button that opens them as a drawer. */
export function FilterDrawer({ activeCount, children }: { activeCount: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const small = window.matchMedia("(max-width: 1023px)").matches;
    if (small) { document.body.style.overflow = "hidden"; closeBtn.current?.focus(); }
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="product-filters"
        className="flex w-full items-center justify-between rounded-xl bg-white px-4 py-3 text-sm font-semibold shadow-sm lg:hidden">
        <span className="inline-flex items-center gap-2"><SlidersHorizontal className="size-4 text-[#e4222a]" />Filters</span>
        {activeCount > 0 ? <span className="rounded-full bg-[#e4222a] px-2 py-0.5 text-xs text-white">{activeCount} on</span> : <span className="text-xs font-normal text-slate-400">Category, price…</span>}
      </button>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}
      <aside id="product-filters" aria-label="Filters"
        onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }} onSubmitCapture={() => setOpen(false)}
        className={`max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:w-[88%] max-lg:max-w-sm max-lg:overflow-y-auto max-lg:bg-slate-100 max-lg:p-3 max-lg:shadow-2xl max-lg:transition-[transform,visibility] max-lg:duration-200 ${open ? "" : "max-lg:invisible max-lg:-translate-x-full"}`}>
        <div className="mb-2 flex items-center justify-between lg:hidden">
          <p className="px-1 text-base font-extrabold">Filters</p>
          <button ref={closeBtn} type="button" onClick={() => setOpen(false)} aria-label="Close filters" className="rounded-full bg-white p-2"><X className="size-4" /></button>
        </div>
        {children}
      </aside>
    </>
  );
}
