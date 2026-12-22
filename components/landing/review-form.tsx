"use client";

import { useState, type FormEvent } from "react";
import { LogOut, Star } from "lucide-react";
import { Stars } from "@/components/landing/stars";
import { useSound } from "@/components/sound-provider";
import {
  SiteApiError,
  siteApi,
  type Me,
  type OwnReview,
} from "@/lib/site-client";

const BODY_MAX = 500;
const PRIMARY =
  "inline-flex cursor-pointer items-center justify-center rounded-xl bg-gradient-to-r from-accent to-orange-500 px-4 py-2.5 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60";
const SECONDARY =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-card-hover disabled:cursor-wait disabled:opacity-60";
// text-base: iOS zooms in on smaller fields.
const FIELD =
  "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-base font-normal text-white placeholder:text-slate-500 focus:border-cyan focus:outline-none";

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
  return (
    <fieldset className="border-0 p-0">
      <legend className="mb-1 p-0 text-sm font-bold text-white">
        Bạn chấm mấy sao?
      </legend>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            key={n}
            className="cursor-pointer rounded-lg p-1 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cyan"
          >
            <input
              type="radio"
              name="stars"
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="sr-only"
            />
            <span className="sr-only">{n} sao</span>
            <Star
              aria-hidden
              className={`h-8 w-8 ${
                n <= value ? "fill-gold text-gold" : "text-slate-500"
              }`}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ReviewForm() {
  const { playClick, playSelect } = useSound();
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
    void run(async () =>
      enter(
        await siteApi<Me>("login", {
          username: form.get("username"),
          password: form.get("password"),
        })
      )
    );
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

  return (
    <div className="mt-6 rounded-2xl border border-line bg-surface/70 p-5">
      <div role="status">
        {sent && (
          <div className="mb-4 space-y-2 text-sm text-slate-200">
            <p className="font-bold text-emerald-400">
              {SENT_NOTE[sent.status]}
            </p>
            <Stars value={sent.stars} />
            {sent.body && (
              <p className="wrap-anywhere whitespace-pre-line">{sent.body}</p>
            )}
          </div>
        )}
      </div>

      {view === "closed" && (
        <button
          type="button"
          className={PRIMARY}
          disabled={busy}
          onClick={() => void open()}
        >
          {sent ? "Viết lại đánh giá" : "Viết đánh giá"}
        </button>
      )}

      {view === "choose" && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" className={PRIMARY} onClick={() => goTo("login")}>
            Đăng nhập tài khoản game
          </button>
          <button
            type="button"
            className={SECONDARY}
            onClick={() => goTo("write")}
          >
            Đánh giá ẩn danh
          </button>
        </div>
      )}

      {view === "login" && (
        <form onSubmit={signIn} className="max-w-sm space-y-3">
          <label className="block text-sm font-bold text-white">
            Tài khoản game
            <input
              name="username"
              required
              maxLength={64}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              className={`mt-1 ${FIELD}`}
            />
          </label>
          <label className="block text-sm font-bold text-white">
            Mật khẩu
            <input
              name="password"
              type="password"
              required
              maxLength={256}
              autoComplete="current-password"
              className={`mt-1 ${FIELD}`}
            />
          </label>
          <p className="text-xs text-muted">
            Mật khẩu gửi thẳng tới máy chủ game, trang này không lưu.
          </p>
          <div className="flex gap-3">
            <button type="submit" className={PRIMARY} disabled={busy}>
              Đăng nhập
            </button>
            <button
              type="button"
              className={SECONDARY}
              onClick={() => goTo("choose")}
            >
              Quay lại
            </button>
          </div>
        </form>
      )}

      {view === "write" && (
        <form onSubmit={send} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-300">
            {player ? (
              <>
                <span>
                  Đánh giá với tên{" "}
                  <strong className="text-white">{player.name}</strong>
                </span>
                <button
                  type="button"
                  className={SECONDARY}
                  disabled={busy}
                  onClick={() => void signOut()}
                >
                  <LogOut aria-hidden className="h-4 w-4" />
                  Đăng xuất
                </button>
              </>
            ) : (
              <span>
                Đánh giá ẩn danh, sẽ hiện sau khi được duyệt.{" "}
                <button
                  type="button"
                  className="cursor-pointer font-bold text-cyan underline"
                  onClick={() => goTo("login")}
                >
                  Đăng nhập để hiện ngay
                </button>
              </span>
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
            Nhận xét (không bắt buộc)
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={BODY_MAX}
              rows={4}
              placeholder="Bạn thích gì, muốn game cải thiện gì?"
              className={`mt-1 ${FIELD}`}
            />
            <span className="block text-right text-xs font-medium text-muted">
              {body.length}/{BODY_MAX}
            </span>
          </label>
          <button type="submit" className={PRIMARY} disabled={busy}>
            {busy ? "Đang gửi..." : "Gửi đánh giá"}
          </button>
        </form>
      )}

      <p role="alert" className="mt-3 mb-0 text-sm text-red-400 empty:hidden">
        {error}
      </p>
    </div>
  );
}
