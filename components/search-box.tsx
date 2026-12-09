import { Search } from "lucide-react";

export function SearchBox({ defaultValue = "", className = "" }: { defaultValue?: string; className?: string }) {
  return (
    <form action="/products" role="search" className={`flex h-11 items-center rounded-full bg-[#f1f1f2] pl-4 pr-1 transition focus-within:bg-white focus-within:ring-2 focus-within:ring-brand/60 ${className}`}>
      <Search className="size-5 shrink-0 text-slate-500" aria-hidden />
      <input name="q" defaultValue={defaultValue} aria-label="Search products" placeholder="Search products, brands and categories" maxLength={80} className="h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] outline-none placeholder:text-slate-500" />
      <button className="h-9 shrink-0 rounded-full bg-brand px-5 text-sm font-bold text-white transition hover:bg-brand-dark">Search</button>
    </form>
  );
}
