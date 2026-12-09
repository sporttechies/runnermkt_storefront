import Link from "next/link";
import { ShoppingCart } from "lucide-react";

export const metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <span className="mx-auto grid size-20 place-items-center rounded-full bg-white text-slate-400 shadow-sm"><ShoppingCart className="size-9" /></span>
      <h1 className="mt-5 text-2xl font-extrabold tracking-tight">Your cart is empty</h1>
      <p className="mt-2 text-slate-600">Ordering is opening very soon. Meanwhile, look around and create your account.</p>
      <Link href="/products" className="mt-6 inline-block rounded-full bg-brand px-8 py-3 text-sm font-bold text-white hover:bg-brand-dark">Start shopping</Link>
    </div>
  );
}
