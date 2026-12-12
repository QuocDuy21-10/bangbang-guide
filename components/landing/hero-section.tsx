"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Gamepad2, Smartphone, Sparkles, ShieldCheck } from "lucide-react";
import { useSound } from "@/components/sound-provider";
import { GAME_DISPLAY_HOST, GAME_URL } from "@/data/game-content";

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const { playClick, playHover, playLaunch } = useSound();

  return (
    <section className="relative overflow-hidden border-b border-line bg-arcade-grid pt-10 pb-16 sm:pt-16 sm:pb-24">
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-cyan/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-72 w-72 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-6"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-cyan/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-cyan">
            <Sparkles className="h-3.5 w-3.5" />
            <span>CHƠI NGAY TRÊN TRÌNH DUYỆT · MIỄN PHÍ 100%</span>
          </div>

          <h1 className="m-0 text-3xl leading-[1.15] font-extrabold tracking-tight text-white sm:text-5xl">
            Huyền Thoại{" "}
            <span className="bg-gradient-to-r from-cyan via-sky-300 to-amber-300 bg-clip-text text-transparent">
              BangBang
            </span>{" "}
            Trở Lại Trên Web!
          </h1>

          <p className="mt-4 mb-6 text-base leading-relaxed text-slate-300 sm:text-lg">
            Điều khiển những chiếc xe tăng siêu anh hùng quen thuộc, tung kỹ
            năng mãn nhãn, săn Boss cùng bạn bè và tranh tài PvP kịch tính ngay
            tại{" "}
            <a
              href={GAME_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={playLaunch}
              className="font-semibold text-cyan underline decoration-cyan/40 underline-offset-4 hover:decoration-cyan"
            >
              {GAME_DISPLAY_HOST}
            </a>
            . Không cần tải file nặng, chơi mượt trên cả máy tính lẫn điện thoại!
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href={GAME_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={playLaunch}
              onMouseEnter={playHover}
              className="animate-pulse-glow inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-orange-500 px-6 py-3.5 text-base font-extrabold text-white no-underline transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              <Gamepad2 className="h-5 w-5" />
              <span>Vào Game Ngay</span>
            </a>

            <Link
              href="/cai-dat-pwa"
              onClick={playClick}
              onMouseEnter={playHover}
              className="inline-flex items-center gap-2 rounded-2xl border border-line bg-card/90 px-5 py-3.5 text-sm font-bold text-slate-100 no-underline transition-colors hover:border-cyan/50 hover:bg-card-hover"
            >
              <Smartphone className="h-4.5 w-4.5 text-cyan" />
              <span>Cài lên điện thoại (PWA)</span>
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Không nạp thẻ · Không thu phí
            </span>
            <span>50+ Chiến tăng kỹ năng riêng</span>
            <span>Hỗ trợ iOS &amp; Android toàn màn hình</span>
          </div>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="lg:col-span-6"
        >
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, -8, 0] }
            }
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative overflow-hidden rounded-3xl border border-cyan/30 bg-card shadow-2xl shadow-cyan/10"
          >
            <div className="relative aspect-[16/9] w-full">
              <Image
                src="/images/hero-banner.jpg"
                alt="Chiến trường BangBang Flash rực lửa"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/20 to-transparent" />
            </div>

            <div className="relative -mt-12 flex items-center justify-between gap-4 px-5 pb-5">
              <div>
                <span className="inline-block rounded-md bg-accent px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase">
                  Online Web
                </span>
                <p className="mt-1 mb-0 text-sm font-bold text-white sm:text-base">
                  Sẵn sàng khai hỏa chỉ sau 1 chạm
                </p>
              </div>
              <a
                href={GAME_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={playLaunch}
                className="shrink-0 rounded-xl bg-cyan px-4 py-2 text-xs font-extrabold text-slate-950 no-underline transition-transform hover:scale-105"
              >
                Chơi miễn phí
              </a>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
