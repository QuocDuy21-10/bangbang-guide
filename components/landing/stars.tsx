import { Star } from "lucide-react";

const SIZE_MAP = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
} as const;

/** Read-only stars with half-star support; the interactive picker lives in ReviewForm. */
export function Stars({
  value,
  size = "sm",
}: {
  value: number;
  size?: keyof typeof SIZE_MAP;
}) {
  const iconClass = SIZE_MAP[size];

  return (
    <span
      role="img"
      aria-label={`${value.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} trên 5 sao`}
      className="inline-flex items-center gap-0.5"
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const diff = value - (n - 1);
        const isFull = diff >= 0.75;
        const isHalf = !isFull && diff >= 0.25;

        if (isHalf) {
          return (
            <span key={n} aria-hidden className={`relative inline-block ${iconClass}`}>
              <Star className={`${iconClass} text-slate-600`} />
              <Star
                className={`${iconClass} absolute inset-0 fill-gold text-gold`}
                style={{ clipPath: "inset(0 50% 0 0)" }}
              />
            </span>
          );
        }

        return (
          <Star
            key={n}
            aria-hidden
            className={`${iconClass} ${
              isFull
                ? "fill-gold text-gold drop-shadow-[0_0_6px_rgba(251,191,36,0.35)]"
                : "text-slate-600"
            }`}
          />
        );
      })}
    </span>
  );
}
