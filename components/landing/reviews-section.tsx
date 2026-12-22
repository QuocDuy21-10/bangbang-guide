import Image from "next/image";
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
  return (
    <li className="flex flex-col gap-2 rounded-2xl border border-line bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <Stars value={review.stars} />
        <time dateTime={review.at} className="text-xs text-muted">
          {DAY.format(new Date(review.at))}
        </time>
      </div>
      <p className="m-0 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-slate-200">
        {review.body}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-x-2 text-xs text-muted">
        <span className="font-bold text-white">{review.name ?? "Ẩn danh"}</span>
        {review.level !== null && <span>Cấp {review.level}</span>}
        {medal && (
          <span className="inline-flex items-center gap-1">
            <Image
              src={medal.image}
              alt=""
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
            />
            {medal.name}
          </span>
        )}
      </div>
    </li>
  );
}

export async function ReviewsSection() {
  const reviews = await getReviews();

  return (
    <section id="danh-gia" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h2 className="mt-0 mb-2 text-2xl font-extrabold text-white sm:text-3xl">
        Người Chơi Đánh Giá Bang Bang Flash
      </h2>
      {!reviews ? (
        <p className="m-0 text-sm text-slate-300">
          Chưa tải được đánh giá, thử lại sau.
        </p>
      ) : reviews.average === null ? (
        <p className="m-0 text-sm text-slate-300">
          Chưa có đánh giá nào. Hãy là người đầu tiên!
        </p>
      ) : (
        <p className="m-0 flex flex-wrap items-center gap-2 text-sm text-slate-300">
          <strong className="text-2xl font-black text-gold">
            {reviews.average.toLocaleString("vi-VN", {
              minimumFractionDigits: 1,
            })}
          </strong>
          <Stars value={reviews.average} />
          <span>{reviews.count.toLocaleString("vi-VN")} lượt đánh giá</span>
        </p>
      )}

      <ReviewForm />

      {reviews && reviews.rows.length > 0 && (
        <ul className="mt-6 mb-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.rows.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </ul>
      )}
    </section>
  );
}
