import Link from "next/link";
import { DELIVERY_FEE } from "@/lib/store-config";

const link = "font-medium text-leaf hover:underline";

/** Descriptive text at the bottom of the home page, for search engines and first-time visitors. */
export function StoreSEOText() {
  return (
    <section className="mt-12 border-t border-slate-200 bg-white py-10 text-slate-700">
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 sm:px-6">
        <div>
          <h1 className="mb-2 text-xl font-bold text-slate-900 md:text-2xl">RunnerMKT - Kenya&apos;s Online Sports &amp; Fitness Marketplace</h1>
          <h2 className="mb-2 text-sm font-semibold text-slate-800 md:text-base">Welcome to the ultimate destination for sports gear and apparel!</h2>
          <p className="text-xs leading-relaxed text-slate-600 md:text-sm">
            Our marketplace is built to make athletic shopping simple. Whether you are on the hunt for professional running shoes, training apparel
            or essential fitness equipment, we&apos;ve got you covered. Skip the stress of hunting through shops and shop from home, with one cart and one
            checkout for items from many sellers.
          </p>
        </div>

        <div className="grid gap-6 text-xs text-slate-600 md:grid-cols-2 md:text-sm">
          <div>
            <h3 className="mb-1 text-sm font-bold text-slate-800 md:text-base">Best Prices, Authentic Brands &amp; Diverse Categories</h3>
            <p className="leading-relaxed">
              We bridge the gap between verified local sellers and athletes, so you get maximum value for your money. Explore running gear, lightweight
              training tees, durable water bottles and protective gym accessories. Look for brands such as{" "}
              <Link href="/products?q=Adidas" className={link}>Adidas</Link>, <Link href="/products?q=Nike" className={link}>Nike</Link>,{" "}
              <Link href="/products?q=Asics" className={link}>Asics</Link> and <Link href="/products?q=Garmin" className={link}>Garmin</Link>.
            </p>
          </div>
          <div>
            <h3 className="mb-1 text-sm font-bold text-slate-800 md:text-base">Delivered by RunnerMKT</h3>
            <p className="leading-relaxed">
              RunnerMKT packs and delivers your order itself. Delivery to our camps and Iten Town Center is KSh {DELIVERY_FEE}, and collecting from our
              pickup station is free. Need help tracking an order? Use <Link href="/track" className={link}>Track an order</Link> with your order number and
              email, no account needed.
            </p>
          </div>
        </div>

        <hr className="border-slate-200" />

        <div>
          <h3 className="mb-4 text-sm font-bold text-slate-900 md:text-base">Frequently Asked Questions (FAQs)</h3>
          <div className="space-y-4 text-xs md:text-sm">
            {[
              ["1. How do I place an order?", "Search or browse categories, add your favourite products to your cart, choose where we should deliver and complete checkout. You can order as a guest or with an account."],
              ["2. What payment methods do you support?", "You can pay with M-PESA, with a card (Visa or Mastercard) through Paystack, by invoice (bank, paybill or till), or in cash when your order arrives."],
              ["3. How long does delivery take?", "Delivery to our Iten camps and town centre is usually the same day, and some camps take 1 to 2 days. The estimate is shown next to each delivery point at checkout."],
              ["4. Can I sell items on RunnerMKT?", "Yes! If you are a sports retailer, supplier or brand in Kenya, use “Sell on RunnerMKT” in the footer to set up your seller account. You confirm the orders and drop the items off at RunnerMKT, and we pack and deliver them."],
            ].map(([q, a]) => <div key={q}><p className="font-semibold text-slate-800">{q}</p><p className="text-slate-600">{a}</p></div>)}
          </div>
        </div>
      </div>
    </section>
  );
}
