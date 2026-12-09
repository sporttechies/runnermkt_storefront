"use client";

import { useState } from "react";
import { fit, thumb } from "@/lib/format";

export function Gallery({ images, name }: { images: { id: string; url: string; alt: string | null }[]; name: string }) {
  const [i, setI] = useState(0);
  if (images.length === 0) return <div className="grid aspect-square place-items-center rounded-2xl bg-slate-100 text-slate-400">No photo</div>;
  const cur = images[i] ?? images[0];
  return (
    <div className="space-y-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={fit(cur.url, 1000)} alt={cur.alt || name} className="aspect-square w-full rounded-2xl border border-slate-200 bg-white object-cover" />
      {images.length > 1 && (
        <ul className="flex flex-wrap gap-2">
          {images.map((img, idx) => (
            <li key={img.id}>
              <button type="button" onClick={() => setI(idx)} aria-label={`Show photo ${idx + 1}`} aria-pressed={idx === i} className={`overflow-hidden rounded-xl border-2 ${idx === i ? "border-[#e4222a]" : "border-transparent"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(img.url, 160)} alt="" className="size-16 object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
