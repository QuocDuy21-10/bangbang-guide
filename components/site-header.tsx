"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bug,
  CalendarCheck,
  ChevronDown,
  Gamepad2,
  LogIn,
  LogOut,
  Menu,
  UserPlus,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useSound } from "@/components/sound-provider";
import { GAME_URL } from "@/data/game-content";

const NAV_LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/huong-dan-choi", label: "Hướng dẫn" },
  { href: "/bang-xep-hang", label: "Xếp hạng" },
  { href: "/#danh-gia", label: "Đánh giá" },
  { href: "/diem-danh", label: "Điểm danh" },
  { href: "/bao-loi", label: "Báo lỗi" },
  { href: "/cai-dat-pwa", label: "Cài app" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { enabled, toggle, playClick, playHover, playLaunch } = useSound();
  const { status, player, openAuth, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [accountOpen]);

  const handleSignOut = async () => {
    playClick();
    setSigningOut(true);
    try {
      await signOut();
      setAccountOpen(false);
      setMobileOpen(false);
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6">
        <Link
          href="/"
          onClick={() => {
            playClick();
            setMobileOpen(false);
          }}
          onMouseEnter={playHover}
          className="flex items-center gap-2.5 text-text no-underline transition-transform hover:scale-[1.02] xl:shrink-0"
        >
          <Image
            src="/icon-192.png"
            alt="Logo BangBang Flash"
            width={38}
            height={38}
            className="h-9.5 w-9.5 shrink-0 rounded-xl border border-cyan/30 shadow-md shadow-cyan/10"
            loading="eager"
          />
          <div className="leading-tight xl:whitespace-nowrap">
            <span className="block text-sm font-extrabold tracking-tight text-white sm:text-base">
              BangBang <span className="text-cyan">Flash</span>
            </span>
            <span className="hidden text-[11px] font-medium text-muted sm:block">
              Huyền thoại bắn tăng Web
            </span>
          </div>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-1 xl:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                onClick={playClick}
                onMouseEnter={playHover}
                className={`rounded-lg px-2 py-2 text-sm whitespace-nowrap font-semibold no-underline transition-colors ${
                  active
                    ? "bg-cyan/15 text-cyan"
                    : "text-muted hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {status === "loading" && (
            <span
              aria-hidden
              className="hidden h-9.5 w-24 animate-pulse rounded-xl border border-line/60 bg-card/70 sm:inline-block"
            />
          )}

          {status === "unauthenticated" && (
            <>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  openAuth("login");
                }}
                onMouseEnter={playHover}
                className="hidden h-9.5 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-card px-3 text-sm font-bold whitespace-nowrap text-slate-100 transition-colors hover:border-cyan/40 hover:bg-card-hover sm:inline-flex"
              >
                <LogIn aria-hidden className="h-4 w-4 text-cyan" />
                <span>Đăng nhập</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  openAuth("register");
                }}
                onMouseEnter={playHover}
                className="hidden h-9.5 cursor-pointer items-center gap-1.5 rounded-xl border border-cyan/35 bg-cyan/10 px-3 text-sm font-bold whitespace-nowrap text-cyan transition-colors hover:bg-cyan/20 xl:inline-flex"
              >
                <UserPlus aria-hidden className="h-4 w-4" />
                <span>Đăng ký</span>
              </button>
            </>
          )}

          {status === "authenticated" && player && (
            <div ref={menuRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setAccountOpen((v) => !v);
                }}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className="inline-flex h-9.5 cursor-pointer items-center gap-2 rounded-xl border border-cyan/30 bg-card px-2.5 text-sm font-bold whitespace-nowrap text-white transition-colors hover:border-cyan/55 hover:bg-card-hover"
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cyan/20 text-xs font-extrabold text-cyan">
                  {player.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-28 truncate">{player.name}</span>
                <span className="hidden rounded-md bg-bg/80 px-1.5 py-0.5 text-[11px] font-semibold text-slate-300 md:inline">
                  Lv.{player.level}
                </span>
                <ChevronDown
                  aria-hidden
                  className={`h-3.5 w-3.5 text-muted transition-transform ${
                    accountOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="absolute top-[calc(100%+0.5rem)] right-0 z-50 w-56 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-2xl shadow-black/50"
                >
                  <div className="mb-1 border-b border-line px-3 py-2">
                    <p className="m-0 truncate text-sm font-extrabold text-white">
                      {player.name}
                    </p>
                    <p className="m-0 text-xs text-muted">
                      Nhân vật · Cấp {player.level}
                    </p>
                  </div>
                  <Link
                    href="/diem-danh"
                    role="menuitem"
                    onClick={() => {
                      playClick();
                      setAccountOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-200 no-underline transition-colors hover:bg-white/5 hover:text-cyan"
                  >
                    <CalendarCheck aria-hidden className="h-4 w-4 text-cyan" />
                    Điểm danh &amp; Vòng quay
                  </Link>
                  <Link
                    href="/bao-loi"
                    role="menuitem"
                    onClick={() => {
                      playClick();
                      setAccountOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-200 no-underline transition-colors hover:bg-white/5 hover:text-cyan"
                  >
                    <Bug aria-hidden className="h-4 w-4 text-cyan" />
                    Báo lỗi nhận quà
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={signingOut}
                    onClick={() => void handleSignOut()}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-xl border-t border-line px-3 py-2 text-left text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/10 disabled:opacity-60"
                  >
                    <LogOut aria-hidden className="h-4 w-4" />
                    {signingOut ? "Đang đăng xuất..." : "Đăng xuất"}
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={toggle}
            aria-label={enabled ? "Tắt âm thanh hiệu ứng" : "Bật âm thanh hiệu ứng"}
            title={enabled ? "Âm thanh: Đang bật" : "Âm thanh: Đang tắt"}
            className={`inline-flex h-9.5 w-9.5 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
              enabled
                ? "border-cyan/35 bg-cyan/10 text-cyan hover:bg-cyan/20"
                : "border-line bg-card text-muted hover:text-white"
            }`}
          >
            {enabled ? (
              <Volume2 className="h-4.5 w-4.5" />
            ) : (
              <VolumeX className="h-4.5 w-4.5" />
            )}
          </button>

          <a
            href={GAME_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={playLaunch}
            onMouseEnter={playHover}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-accent to-orange-500 px-3 py-2 sm:px-3.5 text-sm font-bold text-white no-underline shadow-lg whitespace-nowrap shadow-accent/25 transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <Gamepad2 className="h-4 w-4" />
            <span>Chơi Ngay</span>
          </a>

          <button
            type="button"
            onClick={() => {
              playClick();
              setMobileOpen((v) => !v);
            }}
            aria-expanded={mobileOpen}
            aria-label="Mở menu điều hướng"
            className="inline-flex h-9.5 w-9.5 cursor-pointer items-center justify-center rounded-xl border border-line bg-card text-white xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Menu di động"
          className="border-t border-line bg-surface/95 px-4 py-3 xl:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    playClick();
                    setMobileOpen(false);
                  }}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold no-underline ${
                    active
                      ? "bg-cyan/15 text-cyan"
                      : "text-slate-200 hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="mt-2 border-t border-line pt-3">
              {status === "unauthenticated" && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setMobileOpen(false);
                      openAuth("login");
                    }}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line bg-card px-3 py-2.5 text-sm font-bold text-white transition-colors hover:bg-card-hover"
                  >
                    <LogIn aria-hidden className="h-4 w-4 text-cyan" />
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setMobileOpen(false);
                      openAuth("register");
                    }}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-cyan/35 bg-cyan/10 px-3 py-2.5 text-sm font-bold text-cyan transition-colors hover:bg-cyan/20"
                  >
                    <UserPlus aria-hidden className="h-4 w-4" />
                    Đăng ký
                  </button>
                </div>
              )}

              {status === "authenticated" && player && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-card/80 px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan/20 text-xs font-extrabold text-cyan">
                      {player.name.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="m-0 truncate text-sm font-bold text-white">
                        {player.name}
                      </p>
                      <p className="m-0 text-xs text-muted">
                        Cấp {player.level}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={() => void handleSignOut()}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-line bg-bg/70 px-2.5 py-1.5 text-xs font-bold text-red-300 transition-colors hover:bg-red-500/10 disabled:opacity-60"
                  >
                    <LogOut aria-hidden className="h-3.5 w-3.5" />
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
