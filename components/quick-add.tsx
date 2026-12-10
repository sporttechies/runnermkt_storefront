"use client";

import { Plus } from "lucide-react";
import { useCart } from "@/lib/cart";

export function QuickAdd({ variantId, name }: { variantId: string; name: string }) {
  const { add } = useCart();
  return (
    <button type="button" onClick={() => add(variantId, 1, name)} aria-label={`Add ${name} to cart`} className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-slate-900 text-white shadow transition hover:bg-brand">
      <Plus className="size-5" />
    </button>
  );
}
