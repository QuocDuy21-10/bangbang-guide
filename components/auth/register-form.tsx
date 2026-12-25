"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  Check,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import { FIELD, PRIMARY, SECONDARY } from "@/components/form-styles";
import { useSound } from "@/components/sound-provider";
import { GAME_URL } from "@/data/game-content";
import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  normalizeRegCode,
  normalizeUsername,
  validateCaptcha,
  validateConfirmPassword,
  validatePassword,
  validateRegCode,
  validateUsername,
} from "@/lib/auth-validation";
import {
  SiteApiError,
  errorText,
  registerApi,
  type RegisterCaptcha,
  type RegisterResult,
} from "@/lib/site-client";
import { askTurnstile } from "@/lib/turnstile";

export interface RegisterFormProps {
  onSwitchToLogin: (prefillUsername?: string) => void;
}

const REG_CODE_ERRORS = new Set([
  "REG_CODE_INVALID",
  "REG_CODE_EXPIRED",
  "REG_CODE_FULL",
]);

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const { playClick } = useSound();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [regCode, setRegCode] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState<{
    username?: boolean;
    password?: boolean;
    confirm?: boolean;
    regCode?: boolean;
  }>({});

  const [captchaData, setCaptchaData] = useState<RegisterCaptcha | null>(null);
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [captchaError, setCaptchaError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredUsername, setRegisteredUsername] = useState<string | null>(
    null
  );

  const checkRef = useRef<HTMLDivElement>(null);
  const captchaInputRef = useRef<HTMLInputElement>(null);
  const regCodeInputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    setCaptchaError(null);
    try {
      const next = await registerApi<RegisterCaptcha>("captcha");
      if (!mountedRef.current) return;
      setCaptchaData(next);
    } catch (err) {
      if (!mountedRef.current) return;
      setCaptchaError(errorText(err));
    } finally {
      if (mountedRef.current) setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    registerApi<RegisterCaptcha>("captcha")
      .then((next) => {
        if (active) setCaptchaData(next);
      })
      .catch((err) => {
        if (active) setCaptchaError(errorText(err));
      });
    return () => {
      active = false;
    };
  }, []);

  const usernameErr = touched.username ? validateUsername(username) : null;
  const passwordErr = touched.password
    ? validatePassword(password, username)
    : null;
  const confirmErr = touched.confirm
    ? validateConfirmPassword(password, confirm)
    : null;
  const regCodeErr = touched.regCode
    ? validateRegCode(regCode, Boolean(captchaData?.regcode))
    : null;

  const lengthOk =
    password.length >= PASSWORD_MIN && password.length <= PASSWORD_MAX;
  const diffFromUserOk =
    password.length > 0 &&
    password.toLowerCase() !== normalizeUsername(username);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({
      username: true,
      password: true,
      confirm: true,
      regCode: true,
    });
    setError(null);

    const needsCode = Boolean(captchaData?.regcode);
    const firstError =
      validateUsername(username) ??
      validatePassword(password, username) ??
      validateConfirmPassword(password, confirm) ??
      validateRegCode(regCode, needsCode) ??
      validateCaptcha(captchaInput);

    if (firstError) {
      setError(firstError);
      return;
    }

    if (!captchaData) {
      setError("Chưa tải được mã xác nhận, vui lòng bấm tải lại.");
      return;
    }

    playClick();
    setBusy(true);

    const body = {
      username: normalizeUsername(username),
      password,
      captchaId: captchaData.id,
      captcha: captchaInput.trim(),
      ...(needsCode ? { regCode: normalizeRegCode(regCode) } : {}),
    };

    try {
      let result: RegisterResult;
      try {
        result = await registerApi<RegisterResult>("", body);
      } catch (err) {
        if (
          !(err instanceof SiteApiError) ||
          !err.siteKey ||
          !checkRef.current
        ) {
          throw err;
        }
        // Turnstile runs before register() consumes the captcha, so keep the exact captchaId + captcha.
        const turnstile = await askTurnstile(checkRef.current, err.siteKey);
        result = await registerApi<RegisterResult>("", { ...body, turnstile });
      }
      if (!mountedRef.current) return;
      setRegisteredUsername(result.username);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorText(err));
      if (err instanceof SiteApiError) {
        if (err.renew) {
          setCaptchaInput("");
          void loadCaptcha();
        }
        if (err.code === "CAPTCHA") {
          captchaInputRef.current?.focus();
        } else if (REG_CODE_ERRORS.has(err.code)) {
          regCodeInputRef.current?.focus();
        }
      }
    } finally {
      if (mountedRef.current) setBusy(false);
    }
  };

  if (registeredUsername) {
    return (
      <div className="space-y-4 py-1 text-center">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 aria-hidden className="h-7 w-7" />
        </div>
        <div>
          <h3 className="m-0 text-lg font-extrabold text-white">
            Đăng ký thành công!
          </h3>
          <p className="mt-1.5 mb-0 text-sm text-slate-300">
            Tài khoản{" "}
            <strong className="text-cyan">{registeredUsername}</strong> đã sẵn
            sàng.
          </p>
        </div>

        <ol className="m-0 list-none space-y-2 rounded-2xl border border-line bg-bg/70 p-4 text-left text-xs leading-relaxed text-slate-300">
          <li className="flex items-start gap-2.5">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan/20 text-[11px] font-extrabold text-cyan">
              1
            </span>
            <span>
              Mở game, đăng nhập bằng tài khoản vừa tạo và{" "}
              <strong className="text-white">tạo nhân vật</strong>.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan/20 text-[11px] font-extrabold text-cyan">
              2
            </span>
            <span>
              Quay lại đây đăng nhập để điểm danh, quay thưởng, báo lỗi và đánh
              giá.
            </span>
          </li>
        </ol>

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
          <a
            href={GAME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${PRIMARY} flex-1 no-underline`}
          >
            <span>Vào game tạo nhân vật</span>
            <ExternalLink aria-hidden className="h-4 w-4" />
          </a>
          <button
            type="button"
            className={`${SECONDARY} flex-1`}
            onClick={() => {
              playClick();
              onSwitchToLogin(registeredUsername);
            }}
          >
            Sang đăng nhập
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-3.5" noValidate>
      <label className="block text-xs font-bold text-slate-200">
        Tên tài khoản
        <div className="relative mt-1.5">
          <User
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, username: true }))}
            required
            maxLength={20}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Ví dụ: tank_pro_99"
            className={`${FIELD} pl-10`}
            aria-invalid={Boolean(usernameErr)}
          />
        </div>
        {usernameErr ? (
          <span className="mt-1 block text-xs font-medium text-red-300">
            {usernameErr}
          </span>
        ) : (
          <span className="mt-1 block text-[11px] font-normal text-muted">
            4–20 ký tự, chỉ gồm a–z, 0–9 và dấu _.
          </span>
        )}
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
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            required
            maxLength={PASSWORD_MAX}
            autoComplete="new-password"
            placeholder="Tối thiểu 6 ký tự"
            className={`${FIELD} pr-11 pl-10`}
            aria-invalid={Boolean(passwordErr)}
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
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-normal">
          <span
            className={`inline-flex items-center gap-1 ${
              lengthOk ? "text-emerald-300" : "text-muted"
            }`}
          >
            <Check aria-hidden className="h-3 w-3" />
            6–64 ký tự
          </span>
          <span
            className={`inline-flex items-center gap-1 ${
              diffFromUserOk ? "text-emerald-300" : "text-muted"
            }`}
          >
            <Check aria-hidden className="h-3 w-3" />
            Khác tên tài khoản
          </span>
        </div>
        {passwordErr && (
          <span className="mt-1 block text-xs font-medium text-red-300">
            {passwordErr}
          </span>
        )}
      </label>

      <label className="block text-xs font-bold text-slate-200">
        Nhập lại mật khẩu
        <div className="relative mt-1.5">
          <Lock
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            name="confirmPassword"
            type={showConfirm ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
            required
            maxLength={PASSWORD_MAX}
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu"
            className={`${FIELD} pr-11 pl-10`}
            aria-invalid={Boolean(confirmErr)}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            aria-label={
              showConfirm ? "Ẩn mật khẩu nhập lại" : "Hiện mật khẩu nhập lại"
            }
            className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            {showConfirm ? (
              <EyeOff aria-hidden className="h-4 w-4" />
            ) : (
              <Eye aria-hidden className="h-4 w-4" />
            )}
          </button>
        </div>
        {confirmErr && (
          <span className="mt-1 block text-xs font-medium text-red-300">
            {confirmErr}
          </span>
        )}
      </label>

      {captchaData?.regcode && (
        <label className="block text-xs font-bold text-slate-200">
          Mã đăng ký
          <div className="relative mt-1.5">
            <KeyRound
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              ref={regCodeInputRef}
              name="regCode"
              value={regCode}
              onChange={(e) => setRegCode(e.target.value.toUpperCase())}
              onBlur={() => setTouched((t) => ({ ...t, regCode: true }))}
              required
              maxLength={32}
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="XXXX-XXXX-XXXX"
              className={`${FIELD} pl-10 font-mono tracking-wider uppercase`}
              aria-invalid={Boolean(regCodeErr)}
            />
          </div>
          {regCodeErr && (
            <span className="mt-1 block text-xs font-medium text-red-300">
              {regCodeErr}
            </span>
          )}
        </label>
      )}

      <div>
        <span className="block text-xs font-bold text-slate-200">
          Mã xác nhận
        </span>
        <div className="mt-1.5 flex items-center gap-2.5">
          <div className="relative flex h-12 w-30 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white">
            {captchaLoading && !captchaData ? (
              <Loader2
                aria-hidden
                className="h-4 w-4 animate-spin text-slate-500"
              />
            ) : captchaData ? (
              // eslint-disable-next-line @next/next/no-img-element -- dynamic base64 PNG from game server
              <img
                src={`data:image/png;base64,${captchaData.png}`}
                alt="Mã xác nhận 4 chữ số"
                width={120}
                height={48}
                className="h-12 w-30 select-none [image-rendering:pixelated]"
              />
            ) : (
              <span className="text-[11px] font-semibold text-slate-500">
                Lỗi tải mã
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              setCaptchaInput("");
              void loadCaptcha();
            }}
            disabled={captchaLoading}
            aria-label="Đổi mã xác nhận mới"
            title="Đổi mã xác nhận mới"
            className="inline-flex h-12 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-card text-slate-200 transition-colors hover:border-slate-500 hover:bg-card-hover disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw
              aria-hidden
              className={`h-4 w-4 ${captchaLoading ? "animate-spin" : ""}`}
            />
          </button>

          <input
            ref={captchaInputRef}
            name="captcha"
            value={captchaInput}
            onChange={(e) =>
              setCaptchaInput(e.target.value.replace(/\D/g, "").slice(0, 4))
            }
            required
            inputMode="numeric"
            maxLength={4}
            autoComplete="off"
            aria-label="Nhập 4 số trong ảnh xác nhận"
            placeholder="4 số"
            className={`${FIELD} h-12 text-center font-mono tracking-[0.25em]`}
          />
        </div>
        {captchaError && (
          <p className="mt-1 mb-0 text-xs font-medium text-red-300">
            {captchaError}
          </p>
        )}
      </div>

      <p className="m-0 flex items-center gap-1.5 text-[11px] text-muted">
        <ShieldCheck
          aria-hidden
          className="h-3.5 w-3.5 shrink-0 text-emerald-400"
        />
        Mỗi mạng chỉ đăng ký 1 tài khoản để giữ sân chơi công bằng.
      </p>

      <div ref={checkRef} className="empty:hidden" />

      {error && (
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
            <span>Đang tạo tài khoản...</span>
          </>
        ) : (
          <>
            <UserPlus aria-hidden className="h-4 w-4" />
            <span>Tạo tài khoản</span>
          </>
        )}
      </button>

      <p className="m-0 pt-1 text-center text-xs text-muted">
        Đã có tài khoản?{" "}
        <button
          type="button"
          onClick={() => {
            playClick();
            onSwitchToLogin();
          }}
          className="cursor-pointer font-bold text-cyan underline-offset-2 transition-colors hover:text-sky-300 hover:underline"
        >
          Đăng nhập
        </button>
      </p>
    </form>
  );
}
