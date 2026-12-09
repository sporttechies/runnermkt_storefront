import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { Scroller } from "@/components/scroller";
import type { Card } from "@/lib/server-api";

const THEMES = {
  warm: { box: "bg-[#fdf1ec]", title: "text-brand", btn: "bg-brand text-white hover:bg-brand-dark" },
  red: { box: "bg-brand", title: "text-white", btn: "bg-white text-brand hover:bg-slate-100" },
  green: { box: "bg-[#e7f5ed]", title: "text-leaf-dark", btn: "bg-leaf text-white hover:bg-leaf-dark" },
  dark: { box: "bg-[#1c1c1e]", title: "text-white", btn: "bg-white text-slate-900 hover:bg-slate-100" },
  white: { box: "bg-white", title: "text-slate-900", btn: "bg-brand text-white hover:bg-brand-dark" },
} as const;

/** A coloured product row: heading, "See All" button and a swipeable strip of cards. */
export function Rail({ title, note, href, items, theme = "white" }: { title: string; note?: string; href: string; items: Card[]; theme?: keyof typeof THEMES }) {
  if (items.length === 0) return null;
  const t = THEMES[theme];
  return (
    <section aria-label={title} className={`rounded-xl p-3 sm:p-5 ${t.box}`}>
      <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
        <div className="min-w-0"><h2 className={`truncate text-xl font-extrabold tracking-tight sm:text-2xl ${t.title}`}>{title}</h2>{note && <p className={`text-sm ${theme === "red" || theme === "dark" ? "text-white/80" : "text-slate-600"}`}>{note}</p>}</div>
        <Link href={href} className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition ${t.btn}`}>See All <ArrowRight className="size-4" /></Link>
      </div>
      <Scroller>
        {items.map((p) => <div key={p.id} className="flex w-[46%] shrink-0 snap-start sm:w-[31%] md:w-[23.5%] lg:w-[18.2%] xl:w-[15.8%]"><ProductCard p={p} className="w-full" /></div>)}
      </Scroller>
    </section>
  );
}
