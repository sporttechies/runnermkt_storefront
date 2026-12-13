import { Star } from "lucide-react";

/** Five stars filled to a rating (halves are rounded to the nearest half). Works on the server and in the browser. */
export function Stars({
  value,
  size = "size-4",
}: {
  value: number;
  size?: string;
}) {
  return (
    <span
      className="inline-flex"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, value - (n - 1)));
        return (
          <span key={n} className={`relative inline-block ${size}`}>
            <Star className={`absolute inset-0 ${size} text-slate-300`} />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${Math.round(fill * 2) * 50}%` }}
            >
              <Star className={`${size} fill-[#f5a623] text-[#f5a623]`} />
            </span>
          </span>
        );
      })}
    </span>
  );
}
