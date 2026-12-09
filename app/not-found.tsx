import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight">We can&apos;t find that page</h1>
      <p className="mt-2 text-slate-600">The product may have sold out or been taken down.</p>
      <Link href="/products" className="mt-6 inline-block rounded-xl bg-[#e4222a] px-6 py-3 text-sm font-bold text-white hover:bg-[#bd1a21]">Back to the shop</Link>
    </div>
  );
}
