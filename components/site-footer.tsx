import Link from "next/link";
import { ArrowUp, Mail, MapPin, Phone, Store } from "lucide-react";
import { CONTACT, PICKUP_STATION, SOCIAL_LINKS } from "@/lib/store-config";

type Cat = { slug: string; name: string };

const HELP_LINKS = [
  { label: "Help Center", href: "/help" },
  { label: "Place your Order", href: "/help#place-order" },
  { label: "Payment Options", href: "/help#payment" },
  { label: "Delivery & Tracking", href: "/help#delivery" },
  { label: "Returns & Refunds", href: "/help#returns" },
  { label: "Track an order", href: "/track" },
  { label: "Custom curio request", href: "/custom" },
];
// Simple brand marks (the icon pack no longer ships them).
const ICON = {
  facebook: "M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.2C16.7 2.1 15.7 2 14.6 2 12.2 2 10.5 3.5 10.5 6.2v2.3H8v3.4h2.5V22H14V11.9h2.6l.4-3.4H14z",
  instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.2 5.8a1 1 0 1 1 0 2 1 1 0 0 1 0-2z",
  twitter: "M17.8 3H21l-7 8 8.2 10.9h-6.4l-5-6.6-5.8 6.6H1.800l7.500-8.600L1.500 3h6.600l4.500 6 5.200-6zm-1.100 17h1.800L7.100 4.800H5.200L16.700 20z",
  youtube: "M21.6 7.2a2.5 2.5 0 0 0-1.800-1.800C18.200 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 0 0 2.400 7.200C2 8.800 2 12 2 12s0 3.200.4 4.800a2.500 2.500 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800C22 15.200 22 12 22 12s0-3.200-.4-4.800zM10 15V9l5.200 3L10 15z",
} as const;
const SOCIALS: { key: keyof typeof SOCIAL_LINKS; label: string }[] = [
  { key: "facebook", label: "Facebook" }, { key: "instagram", label: "Instagram" }, { key: "twitter", label: "X (Twitter)" }, { key: "youtube", label: "YouTube" },
];
const linkClass = "text-sm text-white/70 transition-colors hover:text-white hover:underline";
const headingClass = "mb-4 text-sm font-bold uppercase tracking-wider";

export function SiteFooter({ categories, vendorUrl }: { categories: Cat[]; vendorUrl: string }) {
  const socials = SOCIALS.filter((s) => SOCIAL_LINKS[s.key]);
  return (
    <footer className="bg-[#1c1c1e] text-white print:hidden">
      <a href="#top" className="flex items-center justify-center gap-2 bg-white/5 py-3 text-sm font-semibold transition-colors hover:bg-white/10"><ArrowUp className="size-4" />Back to top</a>

      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 md:py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <span className="mb-4 inline-block rounded-lg bg-white p-2">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo.png" alt="RunnerMKT" className="h-9 w-auto" /></span>
            <p className="mb-4 text-sm leading-relaxed text-white/70">Sports apparel and equipment from verified sellers, one cart and one checkout, delivered by RunnerMKT in Iten.</p>
            {socials.length > 0 && (
              <div className="flex items-center gap-3">
                {socials.map(({ key, label }) => (
                  <a key={key} href={SOCIAL_LINKS[key]} target="_blank" rel="noopener noreferrer" aria-label={label} className="rounded-full bg-white/10 p-2 transition-colors hover:bg-leaf"><svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden><path d={ICON[key]} /></svg></a>
                ))}
              </div>
            )}
          </div>

          <nav aria-label="Shop">
            <h3 className={headingClass}>Shop</h3>
            <ul className="space-y-2.5">
              <li><Link href="/products" className={linkClass}>All Products</Link></li>
              <li><Link href="/products?onSale=1" className={linkClass}>Deals</Link></li>
              {categories.slice(0, 5).map((c) => <li key={c.slug}><Link href={`/products?category=${c.slug}`} className={linkClass}>{c.name}</Link></li>)}
              <li><a href={`${vendorUrl}/register`} className={`${linkClass} inline-flex items-center gap-1.5`}><Store className="size-3.5" />Sell on RunnerMKT</a></li>
            </ul>
          </nav>

          <nav aria-label="Customer service">
            <h3 className={headingClass}>Customer Service</h3>
            <ul className="space-y-2.5">{HELP_LINKS.map((l) => <li key={l.label}><Link href={l.href} className={linkClass}>{l.label}</Link></li>)}</ul>
          </nav>

          <div className="col-span-2 md:col-span-1">
            <h3 className={headingClass}>Contact Us</h3>
            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-leaf" /><span>{CONTACT.address}</span></li>
              {CONTACT.phones.length > 0 && (
                <li className="flex items-start gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-leaf" />
                  <span className="flex flex-col">{CONTACT.phones.map((p) => <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="transition-colors hover:text-white hover:underline">{p}</a>)}</span>
                </li>
              )}
              {CONTACT.email && <li className="flex items-start gap-2.5"><Mail className="mt-0.5 size-4 shrink-0 text-leaf" /><a href={`mailto:${CONTACT.email}`} className="break-all transition-colors hover:text-white hover:underline">{CONTACT.email}</a></li>}
              <li className="flex items-start gap-2.5"><Store className="mt-0.5 size-4 shrink-0 text-leaf" /><span><span className="block font-medium text-white/90">{PICKUP_STATION.name}</span>{PICKUP_STATION.description}</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-6 md:flex-row">
          <div className="flex flex-col items-center gap-3 md:items-start">
            <p className="text-sm text-white/50">&copy; {new Date().getFullYear()} RunnerMKT. All rights reserved.</p>
            <a href="https://www.sporttechies.com/" target="_blank" rel="noopener" aria-label="Powered by SportTechies Innovations Limited" className="group inline-flex items-center gap-2.5">
              <span className="text-xs text-white/50">Powered by</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sporttechies.png" alt="SportTechies Innovations Limited" width={640} height={214} className="h-12 w-auto rounded-md bg-white px-2.5 py-1.5 transition group-hover:opacity-90" />
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="text-xs text-white/50">We accept</span>
            {/* eslint-disable @next/next/no-img-element */}
            <img src="/pay/mpesa.svg" alt="M-PESA" width={80} height={43} className="h-9 w-auto rounded-md bg-white px-2 py-1" />
            <img src="/pay/visa.svg" alt="Visa" width={56} height={36} className="h-9 w-auto rounded-md" />
            <img src="/pay/mastercard.svg" alt="Mastercard" width={56} height={36} className="h-9 w-auto rounded-md" />
            {/* eslint-enable @next/next/no-img-element */}
          </div>
        </div>
      </div>
    </footer>
  );
}
