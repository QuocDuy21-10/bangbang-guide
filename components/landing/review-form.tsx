"use client";

import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  CheckCircle2,
  EyeOff,
  Lock,
  LogOut,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  X,
} from "lucide-react";
import { Stars } from "@/components/landing/stars";
import { useSound } from "@/components/sound-provider";
import {
  SiteApiError,
  siteApi,
  type Me,
  type OwnReview,
} from "@/lib/site-client";
import { askTurnstile } from "@/lib/turnstile";

const BODY_MAX = 500;

const STAR_LABELS: Record<number, string> = {
  1: "Chưa ổn",
  2: "Tạm được",
  3: "Khá ổn",
  4: "Rất hay",
  5: "Xuất sắc!",
};

const PRIMARY =
  "cta-sheen inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent to-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-accent/25 transition-all hover:scale-[1.02] hover:shadow-accent/40 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 disabled:hover:scale-100";

const SECONDARY =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-bold text-slate-200 transition-colors hover:border-slate-500 hover:bg-card-hover disabled:cursor-wait disabled:opacity-60";

// text-base: iOS zooms in on smaller fields.
const FIELD =
  "w-full rounded-xl border border-line bg-bg/80 px-3.5 py-2.5 text-base font-normal text-white placeholder:text-slate-500 transition-colors focus:border-cyan focus:ring-2 focus:ring-cyan/20 focus:outline-none";

const SENT_NOTE: Record<OwnReview["status"], string> = {
  pending: "Đã gửi, cảm ơn bạn! Đánh giá ẩn danh sẽ hiện sau khi được duyệt.",
  visible: "Đã lưu, cảm ơn bạn! Danh sách bên dưới cập nhật sau khoảng 1 phút.",
  hidden: "Đã lưu, nhưng đánh giá của bạn đang bị quản trị viên ẩn.",
};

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
                onChange={() => onChange(n)}
                className="sr-only"
              />
              <span className="sr-only">
                {n} sao — {STAR_LABELS[n]}
              </span>
              <Star
                aria-hidden
                className={`h-8 w-8 transition-all duration-150 ${
                  lit
                    ? "fill-gold text-gold drop-shadow-[0_0_10px_rgba(251,191,36,0.55)]"
                    : "text-slate-600 hover:text-slate-400"
                }`}
              />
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
  const [view, setView] = useState<"closed" | "choose" | "login" | "write">(
    "closed"
  );
  /** Null while writing = the review goes out anonymous. */
  const [player, setPlayer] = useState<Me["player"]>(null);
  const [stars, setStars] = useState(0);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<OwnReview | null>(null);
  /** Where Cloudflare shows its box when it wants a click. */
  const check = useRef<HTMLDivElement>(null);

  const run = async (work: () => Promise<void>) => {
    playClick();
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (e) {
      setError(
        e instanceof SiteApiError ? e.message : "Có lỗi xảy ra, thử lại sau."
      );
    } finally {
      setBusy(false);
    }
  };

  const goTo = (next: typeof view) => {
    playClick();
    setError(null);
    setView(next);
  };

  const enter = (me: Me) => {
    setPlayer(me.player);
    // A draft written before the session ran out wins over the stored review.
    if (me.review && !stars && !body) {
      setStars(me.review.stars);
      setBody(me.review.body);
    }
    setView("write");
  };

  // Only now, not on page load: visitors who just read cost the game server nothing.
  const open = () =>
    run(async () => {
      setSent(null);
      const me = await siteApi<Me>("me");
      if (me.player) enter(me);
      else setView("choose");
    });

  const signIn = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = {
      username: form.get("username"),
      password: form.get("password"),
    };
    void run(async () => {
      try {
        enter(await siteApi<Me>("login", body));
      } catch (err) {
        if (!(err instanceof SiteApiError) || !err.siteKey || !check.current)
          throw err;
        const turnstile = await askTurnstile(check.current, err.siteKey);
        enter(await siteApi<Me>("login", { ...body, turnstile }));
      }
    });
  };

  const signOut = () =>
    run(async () => {
      await siteApi("logout", {});
      setPlayer(null);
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
      } catch (err) {
        if (err instanceof SiteApiError && err.code === "SESSION") {
          setPlayer(null);
          setView("login");
        }
        throw err;
      }
    });
  };

  const containerClass = embedded
    ? "flex h-full flex-col justify-center rounded-2xl border border-cyan/20 bg-surface/85 p-5 shadow-xl shadow-black/25 backdrop-blur-sm sm:p-6"
    : "flex h-full flex-col justify-center rounded-3xl border border-line bg-card/90 p-5 shadow-xl shadow-black/15 sm:p-6";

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
          <m.div key="closed" {...motionProps} className="space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-accent/30 bg-accent/15 text-accent">
                <MessageSquarePlus aria-hidden className="h-5 w-5" />
              </div>
              <div>
                <h3 className="m-0 text-base font-extrabold text-white sm:text-lg">
                  {sent
                    ? "Cảm ơn bạn đã góp ý!"
                    : hasReviews
                      ? "Chia sẻ trải nghiệm chiến đấu của bạn"
                      : "Mở bát đánh giá đầu tiên"}
                </h3>
                <p className="mt-1 mb-0 text-xs leading-relaxed text-muted sm:text-sm">
                  {hasReviews
                    ? "Góp ý của bạn giúp game cân bằng hơn và truyền lửa cho anh em mới vào chiến trường."
                    : "Đánh giá bằng tài khoản game để hiện huy chương Rank ngay, hoặc gửi ẩn danh chỉ mất 10 giây."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                className={`${PRIMARY} w-full sm:w-auto`}
                disabled={busy}
                onMouseEnter={playHover}
                onClick={() => void open()}
              >
                <Sparkles aria-hidden className="h-4 w-4" />
                <span>
                  {busy
                    ? "Đang kiểm tra..."
                    : sent
                      ? "Viết lại đánh giá"
                      : "Viết đánh giá ngay"}
                </span>
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                <ShieldCheck aria-hidden className="h-3.5 w-3.5 text-emerald-400" />
                Không lưu mật khẩu · Miễn phí
              </span>
            </div>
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
                onClick={() => goTo("login")}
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

        {view === "login" && (
          <m.form
            key="login"
            {...motionProps}
            onSubmit={signIn}
            className="space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 text-base font-extrabold text-white">
                Đăng nhập tài khoản game
              </h3>
              <button
                type="button"
                onClick={() => goTo("choose")}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-muted transition-colors hover:bg-white/5 hover:text-white"
              >
                <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
                Quay lại
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-bold text-slate-200">
                Tài khoản game
                <input
                  name="username"
                  required
                  maxLength={64}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Nhập tên đăng nhập"
                  className={`mt-1.5 ${FIELD}`}
                />
              </label>
              <label className="block text-xs font-bold text-slate-200">
                Mật khẩu
                <input
                  name="password"
                  type="password"
                  required
                  maxLength={256}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={`mt-1.5 ${FIELD}`}
                />
              </label>
            </div>

            <p className="m-0 flex items-center gap-1.5 text-xs text-muted">
              <Lock aria-hidden className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              Mật khẩu gửi thẳng tới máy chủ game, trang này không lưu.
            </p>

            <div ref={check} className="empty:hidden" />

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button type="submit" className={PRIMARY} disabled={busy}>
                {busy ? "Đang đăng nhập..." : "Đăng nhập & tiếp tục"}
              </button>
              <button
                type="button"
                className={SECONDARY}
                onClick={() => goTo("closed")}
              >
                Hủy
              </button>
            </div>
          </m.form>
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
                    onClick={() => void signOut()}
                  >
                    <LogOut aria-hidden className="h-3.5 w-3.5" />
                    Đăng xuất
                  </button>
                </>
              ) : (
                <>
                  <span>
                    Đánh giá ẩn danh (hiển thị sau khi duyệt).{" "}
                    <button
                      type="button"
                      className="cursor-pointer font-bold text-cyan underline underline-offset-2 hover:text-sky-300"
                      onClick={() => goTo("login")}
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
