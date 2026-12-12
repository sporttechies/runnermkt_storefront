import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT, DELIVERY_FEE, PICKUP_STATION } from "@/lib/store-config";

export const metadata: Metadata = { title: "Help Center", description: "How to order, pay, get your order delivered and return items on RunnerMKT." };

const sec = "scroll-mt-24 rounded-xl bg-white p-6";
const link = "font-semibold text-brand hover:underline";

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold">Help Center</h1>
      <section id="place-order" className={sec}>
        <h2 className="text-lg font-bold">Place your order</h2>
        <p className="mt-2 text-slate-600">Add items to your cart and go to checkout. You don&apos;t need an account: enter your name, phone and email, choose where we should deliver, then pick how you want to pay. We email you a confirmation with your order number.</p>
      </section>
      <section id="payment" className={sec}>
        <h2 className="text-lg font-bold">Payment options</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-600">
          <li><b>M-Pesa:</b> enter your phone number and approve the prompt on your phone.</li>
          <li><b>Card:</b> pay with Visa or Mastercard on a secure Paystack page.</li>
          <li><b>Invoice:</b> you get an invoice with our bank, paybill or till details. Pay, then tell us your payment reference on the order page. We start your order as soon as we confirm the money.</li>
          <li><b>Pay on delivery:</b> pay in cash or M-Pesa to the RunnerMKT rider when your order arrives.</li>
        </ul>
        <p className="mt-2 text-sm text-slate-500">Orders that are not paid in time are cancelled automatically.</p>
      </section>
      <section id="delivery" className={sec}>
        <h2 className="text-lg font-bold">Delivery &amp; tracking</h2>
        <p className="mt-2 text-slate-600">RunnerMKT delivers every order. Delivery to our camps and Iten Town Center costs KSh {DELIVERY_FEE}, once per order even if your items come from several sellers. Or collect it for free from <b>{PICKUP_STATION.name}</b> ({PICKUP_STATION.description}).</p>
        <p className="mt-2 text-slate-600">Track any order with your order number and email on the <Link href="/track" className={link}>Track an order</Link> page.</p>
      </section>
      <section id="returns" className={sec}>
        <h2 className="text-lg font-bold">Returns &amp; refunds</h2>
        <p className="mt-2 text-slate-600">If something isn&apos;t right, open your order after it has been delivered and choose &ldquo;Return items&rdquo; within 7 days. We review the request, collect the items and send your refund. A coupon&apos;s value isn&apos;t refunded in cash.</p>
      </section>
      <section className={sec}>
        <h2 className="text-lg font-bold">Still need help?</h2>
        <p className="mt-2 text-slate-600">{CONTACT.phones.length ? <>Call {CONTACT.phones.join(" or ")}. </> : null}{CONTACT.email ? <>Email <a className={link} href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>. </> : null}You can also visit us at {PICKUP_STATION.name}, {PICKUP_STATION.description}.</p>
      </section>
    </div>
  );
}
