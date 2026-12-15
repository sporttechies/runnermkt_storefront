// Reads the public catalogue from the API on the server, so pages arrive fully built (good for search engines and slow phones).
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4100";

export type Card = {
  id: string; slug: string; name: string; brand: string | null; summary: string | null; currency: string; featured: boolean;
  priceFromCents: number | null; priceToCents: number | null; lowStock: boolean; ratingAvg: number | null; ratingCount: number; quickVariantId: string | null; compareAtCents: number | null; imageUrl: string | null; hoverImageUrl: string | null; inStock: boolean;
  seller: { name: string; slug: string; official?: boolean; verified?: boolean }; category: { name: string; slug: string } | null;
};
export type Category = { slug: string; name: string; description: string | null; imageUrl: string | null; productCount: number };
export type Brand = { slug: string; name: string; imageUrl: string | null; productCount: number };
export type Option = { id: string; label: string; priceCents: number; compareAtCents: number | null; available: boolean; fewLeft: number | null };
export type ProductDetail = Card & {
  description: string | null; tags: string[]; images: { id: string; url: string; alt: string | null }[]; variants: Option[]; related: Card[];
  rating: { avg: number | null; count: number; counts: number[] }; reviews: { id: string; rating: number; title: string | null; body: string | null; author: string; createdAt: string; reply: string | null }[];
  seller: { name: string; slug: string; description: string | null; city: string | null; country: string | null; logoUrl: string | null; official?: boolean; verified?: boolean };
};
export type SellerPage = { slug: string; name: string; description: string | null; logoUrl: string | null; city: string | null; country: string | null; websiteUrl: string | null; since: string | null; official?: boolean; verified?: boolean };
export type Listing = { total: number; page: number; pages: number; data: Card[] };

export async function api<T>(path: string): Promise<T | null> {
  try {
    const r = await fetch(`${API_URL}/api/public${path}`, { cache: "no-store" });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(String(r.status));
    return (await r.json()) as T;
  } catch (e) {
    if (e instanceof Error && e.message === "404") return null;
    throw e;
  }
}
export async function siteStatus(): Promise<{ announcement: { level: string; message: string } | null; registrations: { customers: boolean; vendors: boolean } } | null> {
  try {
    const r = await fetch(`${API_URL}/api/public/site-status`, { cache: "no-store" });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
