"use client";

import { useState } from "react";
import { fit, thumb } from "@/lib/format";

export function Gallery({ images, name }: { images: { id: string; url: string; alt: string | null }[]; name: string }) {
  const [i, setI] = useState(0);
  if (images.length === 0) return <div className="grid aspect-square place-items-center rounded-2xl bg-slate-100 text-slate-400">No photo</div>;
  const cur = images[i] ?? images[0];
  return (
    // Thumbnails run down the left of the picture on larger screens, and under it on phones.
    <div className="flex flex-col-reverse gap-3 md:flex-row md:items-start">
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto pb-1 md:max-h-[460px] md:flex-col md:overflow-y-auto md:overflow-x-hidden md:pb-0 md:pr-1">
          {images.map((img, idx) => (
            <li key={img.id} className="shrink-0">
              <button type="button" onClick={() => setI(idx)} aria-label={`Show photo ${idx + 1}`} aria-pressed={idx === i} className={`block overflow-hidden rounded-xl border-2 ${idx === i ? "border-[#e4222a]" : "border-slate-200 hover:border-slate-400"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(img.url, 160)} alt="" className="size-14 bg-white object-contain sm:size-16" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="min-w-0 flex-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={fit(cur.url, 1000)} alt={cur.alt || name} className="mx-auto aspect-square w-full max-w-[460px] rounded-xl bg-white object-contain md:mx-0" />
      </div>
    </div>
  );
}
