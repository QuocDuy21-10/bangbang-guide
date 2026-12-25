"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Gamepad2, Menu, Volume2, VolumeX, X } from "lucide-react";
import { useSound } from "@/components/sound-provider";
import { GAME_URL } from "@/data/game-content";

const NAV_LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/huong-dan-choi", label: "Hướng dẫn chơi" },
  { href: "/bang-xep-hang", label: "Xếp hạng" },
  { href: "/diem-danh", label: "Điểm danh" },
  { href: "/bao-loi", label: "Báo lỗi" },
  { href: "/cai-dat-pwa", label: "Cài trên điện thoại" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { enabled, toggle, playClick, playHover, playLaunch } = useSound();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          onClick={() => {
            playClick();
            setMobileOpen(false);
          }}
          onMouseEnter={playHover}
          className="flex items-center gap-2.5 text-text no-underline transition-transform hover:scale-[1.02]"
        >
          <Image
            src="/icon-192.png"
            alt="Logo BangBang Flash"
            width={38}
            height={38}
            className="h-9.5 w-9.5 rounded-xl border border-cyan/30 shadow-md shadow-cyan/10"
            loading="eager"
          />
          <div className="leading-tight lg:whitespace-nowrap">
            <span className="block text-base font-extrabold tracking-tight text-white">
              BangBang <span className="text-cyan">Flash</span>
            </span>
            <span className="hidden text-[11px] font-medium text-muted sm:block lg:hidden xl:block">
              Huyền thoại bắn tăng Web
            </span>
          </div>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center lg:flex xl:gap-1"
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
                className={`rounded-lg px-1.5 py-2 text-sm whitespace-nowrap xl:px-3.5 font-semibold no-underline transition-colors ${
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

        <div className="flex items-center gap-2">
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-accent to-orange-500 px-3.5 py-2 text-sm font-bold text-white no-underline shadow-lg lg:whitespace-nowrap shadow-accent/25 transition-transform hover:scale-[1.03] active:scale-[0.98]"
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
            className="inline-flex h-9.5 w-9.5 cursor-pointer items-center justify-center rounded-xl border border-line bg-card text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Menu di động"
          className="border-t border-line bg-surface/95 px-4 py-3 lg:hidden"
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
          </div>
        </nav>
      )}
    </header>
  );
}
