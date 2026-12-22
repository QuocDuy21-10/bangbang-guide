import { Star } from "lucide-react";

/** Read-only stars; the picker lives in the review form. */
export function Stars({ value }: { value: number }) {
  return (
    <span
      role="img"
      aria-label={`${value.toLocaleString("vi-VN")} trên 5 sao`}
      className="inline-flex gap-0.5"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={`h-4 w-4 ${
            n <= Math.round(value) ? "fill-gold text-gold" : "text-slate-600"
          }`}
        />
      ))}
    </span>
  );
}
