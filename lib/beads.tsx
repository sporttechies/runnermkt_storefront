import { useId } from "react";

// Decorative beadwork, drawn in code: no image files, so it stays sharp and loads instantly.
const KENYA = ["#e4222a", "#ffffff", "#12a150", "#111111"];

/** A repeating diamond bead pattern as a CSS background-image value. */
export function beadTile(palette: string[] = KENYA, opacity = 1): string {
  const n = 12, gap = 11, r = 4.3, c = (n - 1) / 2;
  let dots = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = Math.abs(x - c) + Math.abs(y - c);
    const fill = palette[Math.floor(d / 1.6) % palette.length];
    const cx = x * gap + gap / 2, cy = y * gap + gap / 2;
    dots += `<circle cx='${cx}' cy='${cy}' r='${r}' fill='${fill}'/><circle cx='${cx - 1.4}' cy='${cy - 1.5}' r='1.3' fill='white' opacity='.38'/>`;
  }
  const size = n * gap;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}' opacity='${opacity}'>${dots}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** A band of beads in flag colours, like the edge of a beaded bracelet. */
export function BeadBand({ rows = ["#111111", "#ffffff", "#e4222a", "#ffffff", "#12a150"], className = "" }: { rows?: string[]; className?: string }) {
  const id = useId().replace(/:/g, ""), gap = 11, r = 4.6, h = rows.length * gap;
  return (
    <svg aria-hidden="true" className={className} width="100%" height={h} role="presentation">
      <defs>
        <pattern id={id} width={gap * 2} height={h} patternUnits="userSpaceOnUse">
          {rows.map((fill, i) => {
            const off = i % 2 ? gap : 0;
            return [0, 1].map((k) => (
              <g key={`${i}-${k}`}>
                <circle cx={off + k * gap * 2 + gap / 2} cy={i * gap + gap / 2} r={r} fill={fill} stroke={fill === "#ffffff" ? "#d6dbe3" : "none"} strokeWidth={0.6} />
                <circle cx={off + k * gap * 2 + gap / 2 - 1.4} cy={i * gap + gap / 2 - 1.5} r={1.3} fill="white" opacity={0.4} />
              </g>
            ));
          })}
        </pattern>
      </defs>
      <rect width="100%" height={h} fill={`url(#${id})`} />
    </svg>
  );
}

export const KENYA_BEADS = KENYA;
export const FRANCE_BEADS = ["#1f3fbf", "#ffffff", "#e4222a", "#ffffff"];
