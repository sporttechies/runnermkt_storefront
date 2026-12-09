import { Search } from "lucide-react";

export function SearchBox({ defaultValue = "", className = "" }: { defaultValue?: string; className?: string }) {
  return (
    <form action="/products" role="search" className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      <input name="q" defaultValue={defaultValue} aria-label="Search products" placeholder="Search shoes, kit, equipment…" maxLength={80}
        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-[#007cc2] focus:bg-white focus:ring-4 focus:ring-[#007cc2]/15" />
    </form>
  );
}
