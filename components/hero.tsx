"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export type Slide = { eyebrow: string; title: string; text: string; cta: string; href: string; image?: string | null; bg: string; external?: boolean };

/** Big banner that rotates every 6 s; stops while the pointer is over it or the tab is hidden. */
export function Hero({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || slides.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, [paused, slides.length]);
  const arrow = "absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-md hover:bg-slate-50 md:grid";
  return (
    <section aria-roledescription="carousel" aria-label="Highlights" className="relative overflow-hidden rounded-xl" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s, n) => (
          <div key={n} role="group" aria-roledescription="slide" aria-label={`${n + 1} of ${slides.length}`} aria-hidden={n !== i} className={`relative grid min-h-[280px] w-full shrink-0 grid-cols-[1.3fr_1fr] items-center gap-4 overflow-hidden px-6 py-8 text-white sm:min-h-[340px] sm:px-14 md:min-h-[400px] md:px-20 ${s.bg}`}>
            <div className="relative z-[1]">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/80">{s.eyebrow}</p>
              <h2 className="mt-2 text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">{s.title}</h2>
              <p className="mt-3 max-w-md text-sm text-white/85 sm:text-lg">{s.text}</p>
              {s.external
                ? <a href={s.href} tabIndex={n === i ? 0 : -1} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-100">{s.cta} <ArrowRight className="size-4" /></a>
                : <Link href={s.href} tabIndex={n === i ? 0 : -1} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-100">{s.cta} <ArrowRight className="size-4" /></Link>}
            </div>
            {s.image && (
              <div className="relative z-[1] grid place-items-center">
                <span className="absolute size-[85%] rounded-full bg-white/15" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image} alt="" className="relative aspect-square w-full max-w-[320px] rounded-2xl bg-white object-contain p-2 shadow-2xl" />
              </div>
            )}
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <>
          <button type="button" aria-label="Previous slide" onClick={() => setI((i - 1 + slides.length) % slides.length)} className={`${arrow} left-3`}><ChevronLeft className="size-5" /></button>
          <button type="button" aria-label="Next slide" onClick={() => setI((i + 1) % slides.length)} className={`${arrow} right-3`}><ChevronRight className="size-5" /></button>
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-2 rounded-full bg-black/25 px-3 py-1.5">
            {slides.map((_, n) => <button key={n} type="button" aria-label={`Go to slide ${n + 1}`} aria-current={n === i} onClick={() => setI(n)} className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-white" : "w-2 bg-white/60"}`} />)}
          </div>
        </>
      )}
    </section>
  );
}
