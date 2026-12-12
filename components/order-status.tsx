const LABEL: Record<string, string> = { pending: "Waiting for seller", confirmed: "Confirmed", received: "At RunnerMKT", packed: "Packed", out_for_delivery: "On the way", delivered: "Delivered", cancelled: "Cancelled" };
const TONE: Record<string, string> = { pending: "bg-amber-100 text-amber-900", confirmed: "bg-sky-100 text-sky-900", received: "bg-sky-100 text-sky-900", packed: "bg-indigo-100 text-indigo-900", out_for_delivery: "bg-indigo-100 text-indigo-900", delivered: "bg-emerald-100 text-emerald-900", cancelled: "bg-slate-200 text-slate-700" };

export function OrderStatus({ status }: { status: string }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${TONE[status] ?? TONE.pending}`}>{LABEL[status] ?? status}</span>;
}
export const orderDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
