import Image from "next/image";
import { Award, MessageSquareHeart, Quote, Sparkles, Star } from "lucide-react";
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
  const initial = displayName.slice(0, 1).toUpperCase();

  return (
    <li className="group relative flex flex-col gap-3.5 overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-card to-surface/90 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-cyan/35 hover:shadow-xl hover:shadow-cyan/5">
      <Quote
        aria-hidden
        className="pointer-events-none absolute top-4 right-4 h-10 w-10 text-white/[0.04] transition-colors group-hover:text-cyan/[0.08]"
      />

      <div className="flex items-center justify-between gap-2">
        <Stars value={review.stars} size="sm" />
        <time dateTime={review.at} className="text-xs font-medium text-muted">
          {DAY.format(new Date(review.at))}
        </time>
      </div>

      {review.body ? (
        <p className="relative m-0 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-slate-200">
          {review.body}
        </p>
      ) : (
        <p className="m-0 text-xs italic text-muted">
          Đã đánh giá {review.stars} sao cho Bang Bang Flash.
        </p>
      )}

      <div className="mt-auto flex items-center gap-3 border-t border-line/70 pt-3.5">
        {medal ? (
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/10">
            <Image
              src={medal.image}
              alt=""
              width={26}
              height={26}
              className="h-6.5 w-6.5 object-contain"
            />
          </div>
        ) : (
          <div
            aria-hidden
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-extrabold ${
              review.name
                ? "border-cyan/30 bg-cyan/15 text-cyan"
                : "border-line bg-slate-800/80 text-slate-300"
            }`}
          >
            {initial}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-sm font-bold text-white">
              {displayName}
            </span>
            {review.level !== null && (
              <span className="rounded-md border border-cyan/25 bg-cyan/10 px-1.5 py-0.5 text-[10px] font-bold text-cyan">
                Cấp {review.level}
              </span>
            )}
          </div>
          <p className="m-0 text-xs text-muted">
            {medal
              ? medal.name
              : review.name
                ? "Người chơi đã xác thực"
                : "Đánh giá ẩn danh"}
          </p>
        </div>
      </div>
    </li>
  );
}

function RatingBreakdown({ rows }: { rows: Review[] }) {
  const total = rows.length || 1;
  return (
    <div className="mt-5 space-y-2 border-t border-line/80 pt-4">
      {[5, 4, 3, 2, 1].map((star) => {
        const count = rows.filter((r) => Math.round(r.stars) === star).length;
        const pct = Math.round((count / total) * 100);
        return (
          <div key={star} className="flex items-center gap-2.5 text-xs">
            <span className="inline-flex w-8 shrink-0 items-center justify-end gap-0.5 font-bold text-slate-300">
              {star}
              <Star aria-hidden className="h-3 w-3 fill-gold text-gold" />
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-gold transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="w-8 shrink-0 text-right font-medium text-muted tabular-nums">
              {count}
            </span>
          </div>
        );
      })}
    </div>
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
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="m-0 inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-gold uppercase">
              <MessageSquareHeart aria-hidden className="h-3.5 w-3.5" />
              Cộng đồng chiến binh
            </p>
            <h2 className="mt-1.5 mb-0 text-2xl font-extrabold text-white sm:text-4xl">
              Người Chơi Đánh Giá Bang Bang Flash
            </h2>
          </div>
          <p className="m-0 max-w-md text-sm text-muted">
            Cảm nhận thực tế từ các xạ thủ đang chinh chiến trên đấu trường
            Bang Bang Flash.
          </p>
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
            {/* Populated state: Rating overview + interactive composer */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-3xl border border-gold/25 bg-gradient-to-br from-card via-card to-amber-950/20 p-6 shadow-xl shadow-black/15 lg:col-span-5">
                <div className="flex items-center gap-5">
                  <div className="text-center">
                    <div className="text-5xl leading-none font-black tracking-tight text-gold tabular-nums">
                      {reviews.average!.toLocaleString("vi-VN", {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      })}
                    </div>
                    <span className="mt-1 block text-xs font-semibold text-muted">
                      trên 5 sao
                    </span>
                  </div>
                  <div className="space-y-1.5 border-l border-line pl-5">
                    <Stars value={reviews.average!} size="lg" />
                    <p className="m-0 text-sm font-semibold text-slate-200">
                      {reviews.count.toLocaleString("vi-VN")} lượt đánh giá
                    </p>
                    <p className="m-0 text-xs text-muted">
                      Cập nhật trực tiếp từ máy chủ game
                    </p>
                  </div>
                </div>

                {reviews.rows.length > 0 && (
                  <RatingBreakdown rows={reviews.rows} />
                )}
              </div>

              <div className="lg:col-span-7">
                <ReviewForm hasReviews />
              </div>
            </div>

            {reviews.rows.length > 0 && (
              <ul className="mt-6 mb-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
                {reviews.rows.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  );
}
