"use client";

import { useRef, useState, useEffect, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** A horizontally scrolling row with round arrow buttons (desktop) and swipe (phones). */
export function Scroller({ children, className = "", step = 0.9 }: { children: ReactNode; className?: string; step?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const el = ref.current; if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(() => { update(); const el = ref.current; const ro = new ResizeObserver(update); if (el) ro.observe(el); return () => ro.disconnect(); }, []);
  const go = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * step, behavior: "smooth" });
  const btn = "absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-md transition hover:bg-slate-50 md:grid";
  return (
    <div className="relative">
      <div ref={ref} onScroll={update} className={`no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth ${className}`}>{children}</div>
      {!edge.start && <button type="button" onClick={() => go(-1)} aria-label="Scroll left" className={`${btn} -left-4`}><ChevronLeft className="size-5" /></button>}
      {!edge.end && <button type="button" onClick={() => go(1)} aria-label="Scroll right" className={`${btn} -right-4`}><ChevronRight className="size-5" /></button>}
    </div>
  );
}
