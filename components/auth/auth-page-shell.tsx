"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Bug,
  CalendarCheck,
  Loader2,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { AuthPanel, type AuthMode } from "@/components/auth/auth-panel";
import { useAuth } from "@/components/auth/auth-provider";
import { PRIMARY, SECONDARY } from "@/components/form-styles";
import { useSound } from "@/components/sound-provider";
import { safeNextPath } from "@/lib/auth-validation";
import type { Me } from "@/lib/site-client";

export function AuthPageShell({ initialMode }: { initialMode: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status, player, setSignedIn, signOut } = useAuth();
  const { playClick } = useSound();
  const [signingOut, setSigningOut] = useState(false);

  const rawNext = searchParams.get("next");
  const nextPath = safeNextPath(rawNext, "/");
  const hasExplicitNext = Boolean(rawNext) && nextPath !== "/";

  useEffect(() => {
    if (status === "authenticated" && initialMode === "login" && hasExplicitNext) {
      router.replace(nextPath);
    }
  }, [status, initialMode, hasExplicitNext, nextPath, router]);

  const handleModeChange = (nextMode: AuthMode) => {
    const base = nextMode === "login" ? "/dang-nhap" : "/dang-ky";
    const url = hasExplicitNext
      ? `${base}?next=${encodeURIComponent(nextPath)}`
      : base;
    router.replace(url);
  };

  const handleSignedIn = (me: Me) => {
    setSignedIn(me);
    router.replace(nextPath);
  };

  const handleSignOut = async () => {
    playClick();
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <main className="bg-arcade-grid flex min-h-[calc(100dvh-10rem)] items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted no-underline transition-colors hover:text-cyan"
        >
          <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
          Quay lại trang chủ
        </Link>

        <section className="rounded-3xl border border-line bg-surface/95 p-6 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-7">
          <div className="mb-5 flex items-center gap-3">
            <Image
              src="/icon-192.png"
              alt="Logo BangBang Flash"
              width={44}
              height={44}
              className="h-11 w-11 rounded-2xl border border-cyan/30 shadow-md shadow-cyan/15"
            />
            <div>
              <h1 className="m-0 text-xl font-extrabold tracking-tight text-white">
                {status === "authenticated" && player
                  ? "Tài khoản của bạn"
                  : initialMode === "login"
                    ? "Đăng nhập BangBang"
                    : "Đăng ký BangBang"}
              </h1>
              <p className="mt-0.5 mb-0 text-xs text-muted">
                Dùng chung tài khoản với trong game
              </p>
            </div>
          </div>

          {status === "loading" && (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted">
              <Loader2 aria-hidden className="h-4 w-4 animate-spin text-cyan" />
              <span>Đang kiểm tra trạng thái đăng nhập...</span>
            </div>
          )}

          {status === "authenticated" && player && (
            <div className="space-y-5">
              <div className="flex items-center gap-3.5 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4">
                <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cyan/20 text-base font-extrabold text-cyan">
                  {player.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="m-0 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <ShieldCheck aria-hidden className="h-3.5 w-3.5" />
                    Đang đăng nhập
                  </p>
                  <p className="m-0 truncate text-base font-extrabold text-white">
                    {player.name}
                  </p>
                  <p className="m-0 text-xs text-slate-300">
                    Cấp {player.level}
                  </p>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <Link
                  href="/diem-danh"
                  className={`${PRIMARY} no-underline`}
                >
                  <CalendarCheck aria-hidden className="h-4 w-4" />
                  Điểm danh
                </Link>
                <Link href="/bao-loi" className={`${SECONDARY} no-underline`}>
                  <Bug aria-hidden className="h-4 w-4" />
                  Báo lỗi
                </Link>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                <Link
                  href="/"
                  className="text-xs font-semibold text-cyan no-underline hover:underline"
                >
                  Về trang chủ
                </Link>
                <button
                  type="button"
                  disabled={signingOut}
                  onClick={() => void handleSignOut()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-card px-3 py-1.5 text-xs font-bold text-slate-200 transition-colors hover:border-slate-500 hover:bg-card-hover disabled:opacity-60"
                >
                  <LogOut aria-hidden className="h-3.5 w-3.5" />
                  {signingOut ? "Đang đăng xuất..." : "Đăng xuất"}
                </button>
              </div>
            </div>
          )}

          {status === "unauthenticated" && (
            <AuthPanel
              mode={initialMode}
              onModeChange={handleModeChange}
              onSignedIn={handleSignedIn}
            />
          )}
        </section>
      </div>
    </main>
  );
}
