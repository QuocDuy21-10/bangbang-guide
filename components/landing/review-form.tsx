"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  CheckCircle2,
  EyeOff,
  Gift,
  LogOut,
  Send,
  Star,
  UserCheck,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { FIELD, PRIMARY, SECONDARY } from "@/components/form-styles";
import { Stars } from "@/components/landing/stars";
import { useSound } from "@/components/sound-provider";
import { REVIEW_SPINS } from "@/data/checkin";
import {
  SiteApiError,
  errorText,
  siteApi,
  type Me,
  type OwnReview,
} from "@/lib/site-client";

const BODY_MAX = 500;

const STAR_LABELS: Record<number, string> = {
  1: "Chưa ổn",
  2: "Tạm được",
  3: "Khá ổn",
  4: "Rất hay",
  5: "Xuất sắc!",
};

const SENT_NOTE: Record<OwnReview["status"], string> = {
  pending: "Đã gửi, cảm ơn bạn! Đánh giá ẩn danh sẽ hiện sau khi được duyệt.",
  visible: "Đã lưu, cảm ơn bạn! Danh sách bên dưới cập nhật sau khoảng 1 phút.",
  hidden: "Đã lưu, nhưng đánh giá của bạn đang bị quản trị viên ẩn.",
};

const starClass = (lit: boolean) =>
  `h-8 w-8 transition-all duration-150 ${
    lit
      ? "fill-gold text-gold drop-shadow-[0_0_10px_rgba(251,191,36,0.55)]"
      : "text-slate-600 hover:text-slate-400"
  }`;

/** The closed form: buttons, not radios, so an arrow key or the star already given does not misfire. */
function StarButtons({
  value,
  hint,
  onPick,
}: {
  value: number;
  hint: string;
  onPick: (stars: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;

  return (
    <div>
      <div
        role="group"
        aria-label="Chấm sao"
        className="-ml-1.5 inline-flex items-center gap-1"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} sao: ${STAR_LABELS[n]}`}
            onMouseEnter={() => setHovered(n)}
            onClick={() => onPick(n)}
            className="cursor-pointer rounded-xl p-1.5 transition-transform duration-150 hover:scale-115 focus-visible:ring-2 focus-visible:ring-cyan focus-visible:outline-none sm:p-2"
          >
            <Star aria-hidden className={`${starClass(n <= active)} sm:h-9 sm:w-9`} />
          </button>
        ))}
      </div>
      <p className="mt-1 mb-0 text-sm text-muted">
        {hovered ? `${hovered}/5 · ${STAR_LABELS[hovered]}` : hint}
      </p>
    </div>
  );
}

function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (stars: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;

  return (
    <fieldset className="border-0 p-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <legend className="p-0 text-sm font-bold text-white">
          Bạn chấm Bang Bang Flash mấy sao?
        </legend>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors ${
            active > 0
              ? "border border-gold/30 bg-gold/10 text-gold"
              : "bg-slate-800/80 text-muted"
          }`}
        >
          {active > 0 ? `${active}/5 · ${STAR_LABELS[active]}` : "Chọn số sao"}
        </span>
      </div>

      <div
        className="inline-flex items-center gap-1 rounded-2xl border border-line bg-bg/60 p-2"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((n) => {
          const lit = n <= active;
          return (
            <label
              key={n}
              onMouseEnter={() => setHovered(n)}
              className="cursor-pointer rounded-xl p-1.5 transition-transform duration-150 hover:scale-115 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cyan"
            >
              <input
                type="radio"
                name="stars"
                value={n}
                checked={value === n}
                autoFocus={value === n}
                onChange={() => onChange(n)}
                className="sr-only"
              />
              <span className="sr-only">
                {n} sao — {STAR_LABELS[n]}
              </span>
              <Star aria-hidden className={starClass(lit)} />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function ReviewForm({
  hasReviews = true,
  embedded = false,
}: {
  hasReviews?: boolean;
  embedded?: boolean;
}) {
  const { playClick, playHover, playSelect } = useSound();
  const prefersReducedMotion = useReducedMotion();
  const { player, review: storedReview, openAuth, signOut, refresh, handleSessionExpired } =
    useAuth();
  const [view, setView] = useState<"closed" | "choose" | "write">("closed");
  const [stars, setStars] = useState(0);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<OwnReview | null>(null);

  const run = async (work: () => Promise<void>) => {
    playClick();
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const goTo = (next: typeof view) => {
    playClick();
    setError(null);
    setView(next);
  };

  // Stars are picked before the text: without this, sending only new stars would wipe the text already saved.
  const keepStoredText = (stored: OwnReview | null | undefined) => {
    if (stored && !body) setBody(stored.body);
  };

  const enterFromMe = (me: Me | null) => {
    setError(null);
    keepStoredText(me?.review);
    if (me?.review && !stars) setStars(me.review.stars);
    setView("write");
  };

  const open = (picked: number) => {
    playSelect();
    setError(null);
    setSent(null);
    setStars(picked);
    if (player) keepStoredText(storedReview);
    setView(player ? "write" : "choose");
  };

  const handleSignOut = () =>
    run(async () => {
      await signOut();
      setStars(0);
      setBody("");
      setView("choose");
    });

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!stars) {
      setError("Chọn số sao trước khi gửi.");
      return;
    }
    void run(async () => {
      try {
        const { review } = await siteApi<{ review: OwnReview }>("reviews", {
          stars,
          body,
          anonymous: player === null,
        });
        setSent(review);
        setStars(0);
        setBody("");
        setView("closed");
        if (player) void refresh();
      } catch (err) {
        if (err instanceof SiteApiError && err.code === "SESSION") {
          handleSessionExpired({
            reason: "Phiên đăng nhập đã hết hạn, đăng nhập lại để gửi đánh giá.",
          });
        }
        throw err;
      }
    });
  };

  const containerClass = embedded
    ? "flex h-full flex-col justify-center rounded-2xl border border-cyan/20 bg-surface/85 p-5 shadow-xl shadow-black/25 backdrop-blur-sm sm:p-6"
    : "flex h-full flex-col justify-center";

  const motionProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -6 },
        transition: { duration: 0.2, ease: "easeOut" as const },
      };

  return (
    <div className={containerClass}>
      <div role="status">
        {sent && (
          <div className="mb-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-slate-200">
            <div className="mb-2 flex items-start gap-2.5">
              <CheckCircle2
                aria-hidden
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
              />
              <p className="m-0 font-bold text-emerald-300">
                {SENT_NOTE[sent.status]}
              </p>
            </div>
            <div className="pl-7.5">
              <Stars value={sent.stars} size="md" />
              {sent.body && (
                <p className="mt-2 mb-0 wrap-anywhere whitespace-pre-line text-xs leading-relaxed text-slate-300">
                  &ldquo;{sent.body}&rdquo;
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {view === "closed" && (
          <m.div key="closed" {...motionProps} className="space-y-3">
            <h3 className="m-0 text-lg font-extrabold text-balance text-white sm:text-xl">
              {sent
                ? "Cảm ơn bạn đã góp ý!"
                : storedReview
                  ? "Đánh giá của bạn"
                  : hasReviews
                    ? "Bạn chấm Bang Bang Flash mấy sao?"
                    : "Mở bát đánh giá đầu tiên"}
            </h3>
            <StarButtons
              value={stars || (sent ?? storedReview)?.stars || 0}
              hint={
                storedReview
                  ? "Chạm vào sao để sửa đánh giá"
                  : "Chạm vào sao để viết đánh giá"
              }
              onPick={open}
            />
            {!storedReview && (
              <p className="m-0 flex items-start gap-1.5 text-sm font-bold text-gold">
                <Gift aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                Đánh giá bằng tài khoản game nhận {REVIEW_SPINS} lượt quay may mắn.
              </p>
            )}
          </m.div>
        )}

        {view === "choose" && (
          <m.div key="choose" {...motionProps} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="m-0 text-base font-extrabold text-white">
                  Chọn cách gửi đánh giá
                </h3>
                <p className="mt-0.5 mb-0 text-xs text-muted">
                  Bạn có thể đăng nhập để gắn huy chương Rank hoặc gửi ẩn danh.
                </p>
              </div>
              <button
                type="button"
                onClick={() => goTo("closed")}
                aria-label="Đóng khung chọn đánh giá"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-bg/60 text-muted transition-colors hover:border-slate-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onMouseEnter={playHover}
                onClick={() => {
                  playClick();
                  openAuth("login", {
                    reason:
                      "Đăng nhập để đánh giá được hiển thị ngay kèm huy chương Rank.",
                    onSuccess: (me) => enterFromMe(me),
                  });
                }}
                className="group flex cursor-pointer flex-col items-start gap-2 rounded-2xl border border-cyan/35 bg-gradient-to-br from-cyan/12 via-bg/70 to-bg/80 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-cyan hover:shadow-lg hover:shadow-cyan/15"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-cyan/15 text-cyan">
                    <UserCheck aria-hidden className="h-4.5 w-4.5" />
                  </span>
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    Hiện ngay
                  </span>
                </div>
                <div>
                  <span className="block text-sm font-extrabold text-white group-hover:text-cyan">
                    Tài khoản game
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                    Hiển thị tên nhân vật, Cấp độ &amp; Huy chương Rank của bạn.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onMouseEnter={playHover}
                onClick={() => goTo("write")}
                className="group flex cursor-pointer flex-col items-start gap-2 rounded-2xl border border-line bg-bg/60 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-slate-500 hover:bg-card-hover/60"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-700/60 text-slate-200">
                    <EyeOff aria-hidden className="h-4.5 w-4.5" />
                  </span>
                  <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-semibold text-muted">
                    Chờ duyệt
                  </span>
                </div>
                <div>
                  <span className="block text-sm font-extrabold text-white">
                    Đánh giá ẩn danh
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                    Gửi nhanh không cần đăng nhập, hiển thị sau khi được duyệt.
                  </span>
                </div>
              </button>
            </div>
          </m.div>
        )}

        {view === "write" && (
          <m.form
            key="write"
            {...motionProps}
            onSubmit={send}
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-bg/60 px-3.5 py-2.5 text-xs text-slate-300">
              {player ? (
                <>
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-cyan/20 text-[11px] font-extrabold text-cyan">
                      {player.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span>
                      Đánh giá với tên{" "}
                      <strong className="text-white">{player.name}</strong>
                    </span>
                  </span>
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line bg-card px-2.5 py-1 text-xs font-bold text-slate-200 transition-colors hover:border-slate-500 hover:bg-card-hover disabled:opacity-60"
                    disabled={busy}
                    onClick={() => void handleSignOut()}
                  >
                    <LogOut aria-hidden className="h-3.5 w-3.5" />
                    Đăng xuất
                  </button>
                </>
              ) : (
                <>
                  <span className="min-w-0 flex-1">
                    Đánh giá ẩn danh (hiển thị sau khi duyệt).{" "}
                    <button
                      type="button"
                      className="cursor-pointer font-bold text-cyan underline underline-offset-2 hover:text-sky-300"
                      onClick={() => {
                        playClick();
                        openAuth("login", {
                          reason:
                            "Đăng nhập để gắn huy chương Rank cho đánh giá này.",
                          onSuccess: (me) => enterFromMe(me),
                        });
                      }}
                    >
                      Đăng nhập để hiện ngay
                    </button>
                  </span>
                  <button
                    type="button"
                    onClick={() => goTo("closed")}
                    aria-label="Đóng form đánh giá"
                    className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-white/5 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>

            <StarPicker
              value={stars}
              onChange={(n) => {
                playSelect();
                setError(null);
                setStars(n);
              }}
            />

            <label className="block text-sm font-bold text-white">
              Nhận xét của bạn{" "}
              <span className="text-xs font-normal text-muted">
                (không bắt buộc)
              </span>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={BODY_MAX}
                rows={3}
                placeholder="Bạn thích chiến tăng nào nhất, hay muốn game cải thiện thêm điều gì?"
                className={`mt-1.5 resize-y ${FIELD}`}
              />
              <span
                className={`mt-1 block text-right text-xs font-medium ${
                  body.length > BODY_MAX - 80 ? "text-amber-400" : "text-muted"
                }`}
              >
                {body.length}/{BODY_MAX}
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-2.5">
              <button type="submit" className={PRIMARY} disabled={busy}>
                <Send aria-hidden className="h-4 w-4" />
                <span>{busy ? "Đang gửi..." : "Gửi đánh giá"}</span>
              </button>
              <button
                type="button"
                className={SECONDARY}
                disabled={busy}
                onClick={() => goTo("closed")}
              >
                Đóng
              </button>
            </div>
          </m.form>
        )}
      </AnimatePresence>

      <p role="alert" className="mt-3 mb-0 text-sm font-medium text-red-400 empty:hidden">
        {error}
      </p>
    </div>
  );
}
