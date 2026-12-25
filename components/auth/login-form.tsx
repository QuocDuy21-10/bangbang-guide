"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  User,
} from "lucide-react";
import { FIELD, PRIMARY } from "@/components/form-styles";
import { useSound } from "@/components/sound-provider";
import { GAME_URL } from "@/data/game-content";
import { normalizeUsername } from "@/lib/auth-validation";
import { SiteApiError, errorText, siteApi, type Me } from "@/lib/site-client";
import { askTurnstile } from "@/lib/turnstile";

export interface LoginFormProps {
  onSignedIn: (me: Me) => void;
  onSwitchToRegister: () => void;
  initialUsername?: string;
}

export function LoginForm({
  onSignedIn,
  onSwitchToRegister,
  initialUsername = "",
}: LoginFormProps) {
  const { playClick } = useSound();
  const [username, setUsername] = useState(initialUsername);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const checkRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = normalizeUsername(username);
    if (!cleaned || !password) {
      setErrorCode("INVALID");
      setError("Vui lòng nhập đầy đủ tài khoản và mật khẩu.");
      return;
    }

    playClick();
    setBusy(true);
    setError(null);
    setErrorCode(null);

    const body = { username: cleaned, password };
    try {
      let me: Me;
      try {
        me = await siteApi<Me>("login", body);
      } catch (err) {
        if (
          !(err instanceof SiteApiError) ||
          !err.siteKey ||
          !checkRef.current
        ) {
          throw err;
        }
        const turnstile = await askTurnstile(checkRef.current, err.siteKey);
        me = await siteApi<Me>("login", { ...body, turnstile });
      }
      if (!mountedRef.current) return;
      onSignedIn(me);
    } catch (err) {
      if (!mountedRef.current) return;
      setErrorCode(err instanceof SiteApiError ? err.code : "SERVER");
      setError(errorText(err));
    } finally {
      if (mountedRef.current) setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4" noValidate>
      <div className="space-y-3.5">
        <label className="block text-xs font-bold text-slate-200">
          Tài khoản game
          <div className="relative mt-1.5">
            <User
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              maxLength={64}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Nhập tên tài khoản"
              className={`${FIELD} pl-10`}
            />
          </div>
        </label>

        <label className="block text-xs font-bold text-slate-200">
          Mật khẩu
          <div className="relative mt-1.5">
            <Lock
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              maxLength={256}
              autoComplete="current-password"
              placeholder="Nhập mật khẩu"
              className={`${FIELD} pr-11 pl-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              {showPassword ? (
                <EyeOff aria-hidden className="h-4 w-4" />
              ) : (
                <Eye aria-hidden className="h-4 w-4" />
              )}
            </button>
          </div>
        </label>
      </div>

      <p className="m-0 flex items-center gap-1.5 text-xs text-muted">
        <Lock aria-hidden className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
        Mật khẩu gửi thẳng tới máy chủ game, trang này không lưu.
      </p>

      <div ref={checkRef} className="empty:hidden" />

      {error && errorCode === "NO_CHARACTER" && (
        <div
          role="alert"
          className="space-y-2.5 rounded-2xl border border-gold/40 bg-gold/10 p-3.5 text-xs text-amber-100"
        >
          <p className="m-0 flex items-start gap-2 font-semibold">
            <AlertTriangle
              aria-hidden
              className="mt-0.5 h-4 w-4 shrink-0 text-gold"
            />
            <span>{error}</span>
          </p>
          <a
            href={GAME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold/45 bg-gold/20 px-3 py-1.5 text-xs font-bold text-amber-100 no-underline transition-colors hover:bg-gold/30"
          >
            Vào game tạo nhân vật
            <ExternalLink aria-hidden className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {error && errorCode !== "NO_CHARACTER" && (
        <p
          role="alert"
          className="m-0 rounded-xl border border-red-400/35 bg-red-500/10 px-3.5 py-2.5 text-sm font-medium text-red-300"
        >
          {error}
        </p>
      )}

      <button type="submit" className={`${PRIMARY} w-full`} disabled={busy}>
        {busy ? (
          <>
            <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
            <span>Đang đăng nhập...</span>
          </>
        ) : (
          <>
            <LogIn aria-hidden className="h-4 w-4" />
            <span>Đăng nhập</span>
          </>
        )}
      </button>

      <p className="m-0 pt-1 text-center text-xs text-muted">
        Chưa có tài khoản game?{" "}
        <button
          type="button"
          onClick={() => {
            playClick();
            onSwitchToRegister();
          }}
          className="cursor-pointer font-bold text-cyan underline-offset-2 transition-colors hover:text-sky-300 hover:underline"
        >
          Đăng ký ngay
        </button>
      </p>
    </form>
  );
}
