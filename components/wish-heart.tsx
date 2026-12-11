"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/wishlist";

/** The heart on a product card (round, over the photo) or on the product page (labelled button). */
export function WishHeart({ productId, name, variant = "card" }: { productId: string; name: string; variant?: "card" | "button" }) {
  const { has, toggle } = useWishlist();
  const on = has(productId);
  if (variant === "button") {
    return (
      <button type="button" aria-pressed={on} onClick={() => toggle(productId)} className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold transition hover:border-brand hover:text-brand">
        <Heart className={`size-5 ${on ? "fill-brand text-brand" : ""}`} />{on ? "Saved to wishlist" : "Save to wishlist"}
      </button>
    );
  }
  return (
    <button type="button" aria-pressed={on} aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`} onClick={() => toggle(productId)}
      className="absolute right-2 top-2 z-10 grid size-9 place-items-center rounded-full bg-white/90 shadow transition hover:scale-110">
      <Heart className={`size-5 ${on ? "fill-brand text-brand" : "text-slate-500"}`} />
    </button>
  );
}
