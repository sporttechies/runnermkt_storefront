"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ImagePlus, Sparkles, X } from "lucide-react";
import { customApi, type CustomRequest } from "@/lib/api";
import { photoToDataUrl } from "@/lib/photo";
import { BeadBand, FRANCE_BEADS, KENYA_BEADS, beadTile } from "@/lib/beads";
import { areaCls, ErrorNote, errMsg, inputCls, primaryBtn } from "@/components/modal";

const ITEMS = [["bracelet", "Bracelet"], ["necklace", "Necklace"], ["anklet", "Anklet"], ["keyring", "Key ring"], ["earrings", "Earrings"], ["other", "Something else"]];
const EXAMPLES = ["A Kenya flag bracelet with the name MARIE", "A France flag bracelet", "A Kenya x France flag bracelet"];

/** Ask for a custom piece in any language; our team translates it for the craftsperson. */
export default function CustomRequestPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ request: CustomRequest; email: string } | null>(null);
  const [image, setImage] = useState<string>("");
  const file = useRef<HTMLInputElement>(null);

  async function pick(f?: File) {
    if (!f) return;
    setError("");
    try { setImage(await photoToDataUrl(f, 1400, 0.85)); } catch (e) { setError(errMsg(e)); }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) || "").trim();
    setBusy(true);
    try {
      const request = await customApi.create({
        name: v("name"), email: v("email"), phone: v("phone"), country: v("country") || undefined, itemType: v("itemType"), quantity: Number(v("quantity")) || 1,
        description: v("description"), language: v("language") || undefined, imageDataUrl: image || undefined, website: v("website") || undefined,
      });
      setDone({ request, email: v("email") });
      window.scrollTo({ top: 0 });
    } catch (x) { setError(errMsg(x)); }
    setBusy(false);
  }

  if (done) {
    const r = done.request;
    return (
      <div className="bg-slate-50 px-4 py-12" style={{ backgroundImage: beadTile(KENYA_BEADS, 0.08) }}>
        <div className="mx-auto max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white text-center shadow-xl shadow-slate-900/5">
          <BeadBand className="block" />
          <div className="p-6 sm:p-10">
          <CheckCircle2 className="mx-auto size-14 text-[#12a150]" />
          <h1 className="mt-4 text-2xl font-extrabold">We got your request</h1>
          <p className="mt-2 text-slate-600">Your request number is <strong className="text-slate-900">{r.number}</strong>. We sent a confirmation to <strong>{done.email}</strong>.</p>
          <ul className="mx-auto mt-5 max-w-sm space-y-2 text-left text-sm text-slate-600">
            <li>1. Our team will contact you within one working day to confirm the design and the price.</li>
            <li>2. Our craftsperson makes it. Once agreed, a custom piece usually takes about <strong>{r.estimatedDays} days</strong>.</li>
            <li>3. We deliver it to you in Iten, or you can collect it for free from our station.</li>
          </ul>
          <Link href={`/custom/track?number=${encodeURIComponent(r.number)}&email=${encodeURIComponent(done.email)}`} className={`${primaryBtn} mt-6 inline-block`}>Follow my request</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50" style={{ backgroundImage: beadTile(KENYA_BEADS, 0.07) }}>
      <section className="relative overflow-hidden bg-[#14141a] text-white">
        <div aria-hidden className="absolute inset-0 opacity-[0.22]" style={{ backgroundImage: beadTile(KENYA_BEADS, 1), backgroundSize: "88px 88px" }} />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_80%_at_0%_0%,rgba(228,34,42,0.55),transparent),radial-gradient(60%_80%_at_100%_100%,rgba(18,161,80,0.5),transparent)]" />
        <BeadBand className="relative block" />
        <div className="relative mx-auto grid max-w-5xl items-center gap-8 px-4 py-10 sm:py-14 md:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white/90"><Sparkles className="size-4" />Made just for you</span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Request a custom curio</h1>
            <p className="mt-3 max-w-xl text-white/85">Tell us the piece you imagine, such as a bracelet in your flag colours with a name on it. Write in <strong>any language</strong>: our team translates it for the craftsperson.</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">{EXAMPLES.map((x) => <span key={x} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 backdrop-blur">{x}</span>)}</div>
          </div>
          <div className="relative mx-auto h-56 w-full max-w-sm sm:h-72" aria-hidden>
            {/* eslint-disable @next/next/no-img-element */}
            <img src="/curio-1.jpg" alt="" className="absolute left-0 top-2 size-44 -rotate-6 rounded-2xl border-4 border-white object-cover shadow-2xl sm:size-56" />
            <img src="/curio-2.jpg" alt="" className="absolute bottom-0 right-0 size-40 rotate-6 rounded-2xl border-4 border-white object-cover shadow-2xl sm:size-52" />
            {/* eslint-enable @next/next/no-img-element */}
          </div>
        </div>
        <BeadBand rows={FRANCE_BEADS} className="relative block" />
      </section>

      <div className="mx-auto max-w-3xl px-4 pb-12 pt-8 sm:pt-10">
      <form onSubmit={submit} className="relative space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-8">
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">What would you like?
            <select name="itemType" defaultValue="bracelet" className={inputCls}>{ITEMS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          <label className="block text-sm font-semibold">How many?<input name="quantity" type="number" min={1} max={500} defaultValue={1} required className={inputCls} /></label>
        </div>
        <label className="block text-sm font-semibold">Describe your piece
          <textarea name="description" required minLength={10} maxLength={3000} rows={6} className={areaCls} placeholder="Colours, flags, a name or words to write, size, anything else. Any language is fine." />
        </label>
        <label className="block text-sm font-semibold">Language you wrote in <span className="font-normal text-slate-400">(optional)</span><input name="language" maxLength={40} className={inputCls} placeholder="e.g. Français, 日本語, Español" /></label>

        <div>
          <p className="text-sm font-semibold">A picture of the design you want <span className="font-normal text-slate-400">(optional)</span></p>
          <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
          {image ? (
            <div className="mt-2 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="Your design" className="size-24 rounded-xl border border-slate-200 object-cover" />
              <button type="button" onClick={() => setImage("")} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-red-600"><X className="size-4" />Remove</button>
            </div>
          ) : (
            <button type="button" onClick={() => file.current?.click()} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 px-4 py-6 text-sm font-semibold text-slate-600 hover:border-[#e4222a] hover:text-[#e4222a]"><ImagePlus className="size-5" />Add a picture</button>
          )}
        </div>

        <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Your name<input name="name" required autoComplete="name" className={inputCls} /></label>
          <label className="block text-sm font-semibold">Email<input name="email" type="email" required autoComplete="email" className={inputCls} /></label>
          <label className="block text-sm font-semibold">Phone / WhatsApp<input name="phone" type="tel" required autoComplete="tel" className={inputCls} placeholder="+254 7…" /></label>
          <label className="block text-sm font-semibold">Country <span className="font-normal text-slate-400">(optional)</span><input name="country" autoComplete="country-name" className={inputCls} /></label>
        </div>

        {error && <ErrorNote message={error} />}
        <button disabled={busy} className={`${primaryBtn} w-full py-3 text-base`}>{busy ? "Sending…" : "Send my request"}</button>
        <p className="text-center text-xs text-slate-500">Sending a request is free and there is no obligation. We confirm the design and the price with you before anything is made.</p>
      </form>
      </div>
    </div>
  );
}
