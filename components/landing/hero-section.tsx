"use client";

import Image from "next/image";
import Link from "next/link";
import { m, useReducedMotion } from "motion/react";
import {
  Crosshair,
  Gamepad2,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useSound } from "@/components/sound-provider";
import { GAME_DISPLAY_HOST, GAME_URL } from "@/data/game-content";

const HERO_STATS = [
  {
    icon: ShieldCheck,
    iconClass: "text-emerald-400",
    title: "Miễn phí 100%",
    sub: "Không nạp thẻ · Phi thương mại",
  },
  {
    icon: Crosshair,
    iconClass: "text-cyan",
    title: "50+ Chiến tăng",
    sub: "Bộ 4 kỹ năng chiến đấu riêng",
  },
  {
    icon: Smartphone,
    iconClass: "text-amber-300",
    title: "Web & PWA",
    sub: "Mượt trên PC, iOS & Android",
  },
];

export function HeroSection() {
  const { playClick, playHover, playLaunch } = useSound();
  const prefersReducedMotion = useReducedMotion();

  const enter = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: "easeOut" as const },
        };

  return (
    <section className="relative overflow-hidden border-b border-line bg-arcade-grid pt-10 pb-16 sm:pt-16 sm:pb-24">
      {/* Ambient glow layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-[26rem] w-[48rem] -translate-x-1/2 rounded-full bg-cyan/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-80 w-80 rounded-full bg-accent/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-0 h-64 w-64 rounded-full bg-amber-400/[0.06] blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <m.div
            {...enter(0)}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan/35 bg-cyan/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-cyan shadow-sm shadow-cyan/10"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>CHƠI NGAY TRÊN TRÌNH DUYỆT · MIỄN PHÍ 100%</span>
          </m.div>

          <m.h1
            {...enter(0.06)}
            className="m-0 text-3xl leading-[1.12] font-extrabold tracking-tight text-white sm:text-5xl"
          >
            Game Bắn Tank Huyền Thoại{" "}
            <span className="bg-gradient-to-r from-cyan via-sky-300 to-amber-300 bg-clip-text text-transparent">
              Bang Bang Flash
            </span>{" "}
            Trên Web!
          </m.h1>

          <m.p
            {...enter(0.12)}
            className="mt-4 mb-7 text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            Chơi lại game Bang Bang tuổi thơ: điều khiển những chiếc xe tăng
            siêu anh hùng quen thuộc, tung kỹ năng mãn nhãn, săn Boss cùng bạn
            bè và tranh tài PvP kịch tính ngay tại{" "}
            <a
              href={GAME_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={playLaunch}
              className="font-semibold text-cyan underline decoration-cyan/40 underline-offset-4 transition-colors hover:text-sky-300 hover:decoration-cyan"
            >
              {GAME_DISPLAY_HOST}
            </a>
            . Không cần tải file nặng, chơi mượt trên cả máy tính lẫn điện thoại!
          </m.p>

          <m.div
            {...enter(0.18)}
            className="flex flex-wrap items-center gap-3.5"
          >
            <a
              href={GAME_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={playLaunch}
              onMouseEnter={playHover}
              className="cta-sheen animate-pulse-glow inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-accent to-orange-500 px-6 py-3.5 text-base font-extrabold text-white no-underline transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              <Gamepad2 className="h-5 w-5" />
              <span>Vào Game Ngay</span>
            </a>

            <Link
              href="/cai-dat-pwa"
              onClick={playClick}
              onMouseEnter={playHover}
              className="inline-flex items-center gap-2 rounded-2xl border border-line bg-card/90 px-5 py-3.5 text-sm font-bold text-slate-100 no-underline transition-all hover:-translate-y-0.5 hover:border-cyan/50 hover:bg-card-hover"
            >
              <Smartphone className="h-4.5 w-4.5 text-cyan" />
              <span>Cài lên điện thoại (PWA)</span>
            </Link>
          </m.div>

          <m.div
            {...enter(0.24)}
            className="mt-8 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
          >
            {HERO_STATS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-2.5 rounded-2xl border border-line/80 bg-surface/65 p-3 backdrop-blur-sm"
                >
                  <Icon
                    aria-hidden
                    className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${item.iconClass}`}
                  />
                  <div className="min-w-0">
                    <span className="block text-xs font-extrabold text-white">
                      {item.title}
                    </span>
                    <span className="block text-[11px] leading-snug text-muted">
                      {item.sub}
                    </span>
                  </div>
                </div>
              );
            })}
          </m.div>
        </div>

        <m.div
          {...(prefersReducedMotion
            ? {}
            : {
                initial: { opacity: 0, scale: 0.97, y: 12 },
                animate: { opacity: 1, scale: 1, y: 0 },
                transition: { duration: 0.55, delay: 0.1, ease: "easeOut" },
              })}
          className="lg:col-span-6"
        >
          <div className="animate-hero-float group relative overflow-hidden rounded-3xl border border-cyan/35 bg-card p-1.5 shadow-2xl shadow-cyan/15">
            <div className="relative overflow-hidden rounded-[1.25rem] bg-bg">
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <Image
                  src="/images/hero-banner.jpg"
                  alt="Chiến trường Bang Bang Flash rực lửa"
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/25 to-transparent" />
              </div>

              <div className="relative -mt-12 flex items-center justify-between gap-4 px-5 pb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-bg/85 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-emerald-300 uppercase backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Online Web
                  </span>
                  <p className="mt-1.5 mb-0 text-sm font-bold text-white sm:text-base">
                    Sẵn sàng khai hỏa chỉ sau 1 chạm
                  </p>
                </div>
                <a
                  href={GAME_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={playLaunch}
                  onMouseEnter={playHover}
                  className="shrink-0 rounded-xl bg-cyan px-4 py-2 text-xs font-extrabold text-slate-950 no-underline shadow-md shadow-cyan/25 transition-transform hover:scale-105 active:scale-95"
                >
                  Chơi miễn phí
                </a>
              </div>
            </div>
          </div>
        </m.div>
      </div>
    </section>
  );
}
