// Shop details shown in the footer and on the help pages. Contact and social details come from .env so you can
// change them without touching code (anything left empty is simply not shown).
const list = (v?: string) => (v || "").split(",").map((s) => s.trim()).filter(Boolean);

export const VENDOR_PORTAL_URL = process.env.NEXT_PUBLIC_VENDOR_URL || "http://localhost:3101";

/** Sh. fee for delivery to any camp or town point. The real fee per point is set in the admin; this is only used in marketing text. */
export const DELIVERY_FEE = 100;

export const PICKUP_STATION = {
  name: "SportTechies Innovations Pickup Station",
  description: "Opp. Iten Police Station, Next to Tirop's Angels",
};

export const CONTACT = {
  address: "Iten, Elgeyo-Marakwet, Kenya",
  phones: list(process.env.NEXT_PUBLIC_CONTACT_PHONES),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
};

export const SOCIAL_LINKS = {
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  twitter: process.env.NEXT_PUBLIC_TWITTER_URL || "",
  youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
};
