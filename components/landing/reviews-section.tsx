import Image from "next/image";
import { Award, MessageSquareHeart, Sparkles, Star } from "lucide-react";
import { ReviewForm } from "@/components/landing/review-form";
import { Stars } from "@/components/landing/stars";
import { medalOf } from "@/data/ladder";
import { getReviews, type Review } from "@/lib/game-api";

const DAY = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function ReviewCard({ review }: { review: Review }) {
  const medal = medalOf(review.section);
  const displayName = review.name ?? "Chiến binh ẩn danh";
  const standing =
    medal?.name ?? (review.name ? "Đã xác thực" : "Ẩn danh");

  return (
    <li className="flex w-[78%] shrink-0 snap-start flex-col gap-3 rounded-2xl border border-line bg-card/80 p-4 transition-colors hover:border-cyan/35 sm:w-auto">
      <Stars value={review.stars} size="sm" />

      <p className="m-0 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-slate-200">
        {review.body}
      </p>

      <div className="mt-auto flex items-center gap-2.5 pt-1">
        {medal ? (
          <Image
            src={medal.image}
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 object-contain"
          />
        ) : (
          <span
            aria-hidden
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
              review.name ? "bg-cyan/15 text-cyan" : "bg-slate-800 text-slate-300"
            }`}
          >
            {displayName.slice(0, 1).toUpperCase()}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-bold text-white">
              {displayName}
            </span>
            {review.level !== null && (
              <span className="shrink-0 text-xs font-bold text-cyan">
                Cấp {review.level}
              </span>
            )}
          </div>
          <p className="m-0 truncate text-xs text-muted">
            {standing} ·{" "}
            <time dateTime={review.at}>{DAY.format(new Date(review.at))}</time>
          </p>
        </div>
      </div>
    </li>
  );
}

function RatingBreakdown({ byStar }: { byStar: number[] }) {
  const total = byStar.reduce((sum, count) => sum + count, 0) || 1;
  return (
    <ul className="m-0 mt-5 list-none space-y-2 p-0">
      {[5, 4, 3, 2, 1].map((star) => {
        const count = byStar[star - 1];
        const pct = (count / total) * 100;
        return (
          <li key={star} className="flex items-center gap-2.5 text-xs">
            <span className="inline-flex w-7 shrink-0 items-center justify-end gap-0.5 font-bold text-slate-300">
              {star}
              <span className="sr-only"> sao:</span>
              <Star aria-hidden className="h-3 w-3 fill-gold text-gold" />
            </span>
            <span
              aria-hidden
              className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800/90"
            >
              <span
                className={`block h-full rounded-full bg-gold ${count ? "min-w-1" : ""}`}
                style={{ width: `${pct}%` }}
              />
            </span>
            <span className="w-20 shrink-0 text-right text-muted tabular-nums">
              <span className="font-semibold text-slate-200">
                {count.toLocaleString("vi-VN")}
              </span>{" "}
              · {count > 0 && pct < 1 ? "<1" : Math.round(pct)}%
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export async function ReviewsSection() {
  const reviews = await getReviews();
  const hasAverage = reviews !== null && reviews.average !== null;

  return (
    <section
      id="danh-gia"
      className="relative overflow-hidden py-16 sm:py-20"
    >
      {/* Subtle ambient depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/4 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-72 w-72 rounded-full bg-cyan/[0.06] blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 sm:mb-8">
          <p className="m-0 inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-gold uppercase">
            <MessageSquareHeart aria-hidden className="h-3.5 w-3.5" />
            Cộng đồng chiến binh
          </p>
          <h2 className="mt-1.5 mb-0 text-2xl font-extrabold text-balance text-white sm:text-4xl">
            Người Chơi Đánh Giá Bang Bang Flash
          </h2>
        </div>

        {/* Empty or unavailable state: unified 2-column inviting bento card */}
        {!hasAverage ? (
          <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-card via-card to-surface p-6 shadow-2xl shadow-black/25 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full bg-gold/10 blur-3xl"
            />
            <div className="relative grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="space-y-4 lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1.5">
                  <Stars value={5} size="sm" />
                  <span className="text-xs font-bold text-gold">
                    {!reviews
                      ? "Đang đồng bộ đánh giá"
                      : "Chờ những đánh giá đầu tiên"}
                  </span>
                </div>

                <h3 className="m-0 text-xl leading-snug font-extrabold text-white sm:text-2xl">
                  {!reviews
                    ? "Chưa tải được đánh giá từ máy chủ game"
                    : "Chưa có đánh giá nào — Hãy là người đầu tiên!"}
                </h3>

                <p className="m-0 text-sm leading-relaxed text-slate-300">
                  {!reviews
                    ? "Máy chủ đánh giá đang tạm bận, bạn có thể thử tải lại trang sau hoặc gửi cảm nhận ngay bên cạnh."
                    : "Bạn đã thử cảm giác bắn tank tuổi thơ trên web chưa? Hãy để lại vài dòng cảm nhận để các chiến binh mới có thêm động lực vào trận!"}
                </p>

                <div className="grid gap-2.5 pt-1 sm:grid-cols-2">
                  <div className="flex items-start gap-2.5 rounded-2xl border border-line/80 bg-bg/50 p-3">
                    <Award
                      aria-hidden
                      className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold"
                    />
                    <span className="text-xs leading-relaxed text-slate-300">
                      <strong className="text-white">Đăng nhập game</strong> để
                      hiện tên, Cấp &amp; Huy chương Rank ngay.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 rounded-2xl border border-line/80 bg-bg/50 p-3">
                    <Sparkles
                      aria-hidden
                      className="mt-0.5 h-4.5 w-4.5 shrink-0 text-cyan"
                    />
                    <span className="text-xs leading-relaxed text-slate-300">
                      <strong className="text-white">Gửi ẩn danh</strong> siêu
                      nhanh không cần tài khoản.
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <ReviewForm hasReviews={false} embedded />
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Populated state: the score and the star picker share one panel */}
            <div className="grid rounded-3xl border border-line bg-card/90 shadow-xl shadow-black/15 lg:grid-cols-2">
              <div className="flex flex-col justify-center p-5 sm:p-8">
                <div className="flex items-center gap-4">
                  <span className="text-6xl leading-none font-black tracking-tight text-gold tabular-nums">
                    {reviews.average!.toLocaleString("vi-VN", {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })}
                  </span>
                  <div>
                    <Stars value={reviews.average!} size="lg" />
                    <p className="m-0 text-sm font-semibold text-slate-200">
                      {reviews.count.toLocaleString("vi-VN")} lượt đánh giá
                    </p>
                  </div>
                </div>
                {reviews.byStar && <RatingBreakdown byStar={reviews.byStar} />}
              </div>

              <div className="border-t border-line p-5 sm:p-8 lg:border-t-0 lg:border-l">
                <ReviewForm />
              </div>
            </div>

            {reviews.rows.length > 0 && (
              <>
                <h3 className="mt-8 mb-3 text-lg font-extrabold text-white">
                  Nhận xét mới nhất
                </h3>
                {/* A swipe row on phones, where twelve stacked cards would bury the rest of the page */}
                <ul className="-mx-4 my-0 flex list-none snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:p-0 lg:grid-cols-3">
                  {reviews.rows.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
