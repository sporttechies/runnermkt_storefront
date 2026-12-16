import { BadgeCheck } from "lucide-react";

/** Shown next to sellers the RunnerMKT team has verified as an official brand store. */
export function OfficialBadge({ size = "sm", label = "Official store" }: { size?: "sm" | "lg"; label?: string }) {
  const big = size === "lg";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-[#e8f1fd] font-semibold text-[#1d4ed8] ${big ? "px-3 py-1 text-sm" : "px-1.5 py-0.5 text-[10px]"}`} title="Verified by RunnerMKT as the brand's official store">
      <BadgeCheck className={big ? "size-4" : "size-3"} aria-hidden />{label}
    </span>
  );
}

/** The blue tick after a seller's name: they sent a business certificate and a KRA PIN certificate that our team accepted. */
export function VerifiedTick({ className = "size-[1.1em]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label="Verified seller" className={`inline-block shrink-0 align-[-0.15em] ${className}`}>
      <title>Verified seller: business registration and KRA PIN checked by RunnerMKT</title>
      <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" fill="#0095f6" stroke="#0095f6" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="m8.6 12.2 2.4 2.4 4.6-4.8" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A seller's name followed by the blue tick when they are verified. */
export function SellerName({ seller }: { seller: { name: string; verified?: boolean } }) {
  return <>{seller.name}{seller.verified && <> <VerifiedTick /></>}</>;
}
