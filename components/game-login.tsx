"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { FIELD, PRIMARY, SECONDARY } from "@/components/form-styles";
import { useSound } from "@/components/sound-provider";
import { SiteApiError, errorText, siteApi, type Me } from "@/lib/site-client";
import { askTurnstile } from "@/lib/turnstile";

/** Sign-in with a game account. The password goes straight to the game server. */
export function GameLogin({
  onSignedIn,
  onBack,
  onCancel,
}: {
  onSignedIn: (me: Me) => void;
  onBack?: () => void;
  onCancel?: () => void;
}) {
  const { playClick } = useSound();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Where Cloudflare shows its box when it wants a click. */
  const check = useRef<HTMLDivElement>(null);

  const signIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = {
      username: form.get("username"),
      password: form.get("password"),
    };
    playClick();
    setBusy(true);
    setError(null);
    try {
      let me: Me;
      try {
        me = await siteApi<Me>("login", body);
      } catch (err) {
        if (!(err instanceof SiteApiError) || !err.siteKey || !check.current)
          throw err;
        const turnstile = await askTurnstile(check.current, err.siteKey);
        me = await siteApi<Me>("login", { ...body, turnstile });
      }
      onSignedIn(me);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void signIn(e)} className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 text-base font-extrabold text-white">
          Đăng nhập tài khoản game
        </h3>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-muted transition-colors hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
            Quay lại
          </button>
        )}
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

      <div className="flex flex-wrap gap-2.5 pt-3">
        <button type="submit" className={PRIMARY} disabled={busy}>
          {busy ? "Đang đăng nhập..." : "Đăng nhập & tiếp tục"}
        </button>
        {onCancel && (
          <button type="button" className={SECONDARY} onClick={onCancel}>
            Hủy
          </button>
        )}
      </div>

      <p
        role="alert"
        className="m-0 text-sm font-medium text-red-400 empty:hidden"
      >
        {error}
      </p>
    </form>
  );
}
