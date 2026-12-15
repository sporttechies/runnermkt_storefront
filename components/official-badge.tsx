import { BadgeCheck, ShieldCheck } from "lucide-react";

/** Shown next to sellers the RunnerMKT team has verified as an official brand store. */
export function OfficialBadge({ size = "sm", label = "Official store" }: { size?: "sm" | "lg"; label?: string }) {
  const big = size === "lg";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-[#e8f1fd] font-semibold text-[#1d4ed8] ${big ? "px-3 py-1 text-sm" : "px-1.5 py-0.5 text-[10px]"}`} title="Verified by RunnerMKT as the brand's official store">
      <BadgeCheck className={big ? "size-4" : "size-3"} aria-hidden />{label}
    </span>
  );
}

/** Shown for sellers who sent a business certificate and KRA PIN certificate that our team accepted. */
export function VerifiedBadge({ size = "sm" }: { size?: "sm" | "lg" }) {
  const big = size === "lg";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-[#e5f5ec] font-semibold text-[#0d7a3d] ${big ? "px-3 py-1 text-sm" : "px-1.5 py-0.5 text-[10px]"}`} title="Verified as legitimate: business registration and KRA PIN checked by RunnerMKT">
      <ShieldCheck className={big ? "size-4" : "size-3"} aria-hidden />Verified seller
    </span>
  );
}

/** One place that decides which badge(s) to show: official stores are verified by definition, so they get only the Official badge. */
export function SellerBadges({ seller, size = "sm" }: { seller: { official?: boolean; verified?: boolean }; size?: "sm" | "lg" }) {
  if (seller.official) return <OfficialBadge size={size} />;
  if (seller.verified) return <VerifiedBadge size={size} />;
  return null;
}
