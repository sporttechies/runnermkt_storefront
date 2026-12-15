import { Navigation } from "lucide-react";

/** Opens Google Maps with directions from the shopper's current location (Maps asks for it) to a delivery point. */
export function directionsUrl(p: { name: string | null; latitude?: number | null; longitude?: number | null }) {
  const dest = p.latitude != null && p.longitude != null ? `${p.latitude},${p.longitude}` : `${p.name ?? "RunnerMKT pickup station"}, Iten, Kenya`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}

export function DirectionsLink({ point, className = "" }: { point: { name: string | null; latitude?: number | null; longitude?: number | null }; className?: string }) {
  return (
    <a href={directionsUrl(point)} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 ${className}`}>
      <Navigation className="size-3.5 text-brand" aria-hidden />Get directions
    </a>
  );
}
