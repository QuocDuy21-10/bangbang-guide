"use client";

import Link from "next/link";
import { m, useReducedMotion } from "motion/react";
import { Keyboard, Smartphone, BookOpen, ArrowRight } from "lucide-react";
import { CONTROLS_MOBILE, CONTROLS_PC } from "@/data/game-content";
import { useSound } from "@/components/sound-provider";

export function HowToPlayPreview() {
  const prefersReducedMotion = useReducedMotion();
  const { playClick, playHover } = useSound();

  return (
    <section
      id="huong-dan"
      className="relative overflow-hidden border-y border-line bg-surface/50 py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/3 h-64 w-64 rounded-full bg-cyan/[0.05] blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="m-0 text-xs font-bold tracking-widest text-cyan uppercase">
              Làm quen chỉ trong 1 phút
            </p>
            <h2 className="mt-1 mb-0 text-2xl font-extrabold text-white sm:text-3xl">
              Hướng Dẫn Chơi Cơ Bản
            </h2>
          </div>

          <Link
            href="/huong-dan-choi"
            onClick={playClick}
            onMouseEnter={playHover}
            className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-cyan/35 bg-cyan/10 px-4 py-2 text-xs font-bold text-cyan no-underline transition-all hover:-translate-y-0.5 hover:bg-cyan/20"
          >
            <BookOpen className="h-4 w-4" />
            <span>Xem tài liệu chi tiết</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-card to-surface/90 p-6 shadow-xl shadow-black/15 transition-colors hover:border-cyan/35"
          >
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-cyan/70 to-transparent"
            />
            <div className="mb-5 flex items-center gap-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cyan/25 bg-cyan/15 text-cyan">
                <Keyboard className="h-5 w-5" />
              </div>
              <div>
                <h3 className="m-0 text-lg font-bold text-white">
                  Trên Máy Tính (PC / Laptop)
                </h3>
                <p className="m-0 text-xs text-muted">
                  Di chuyển bằng bàn phím, ngắm bắn bằng chuột
                </p>
              </div>
            </div>

            <ul className="m-0 list-none space-y-2.5 p-0">
              {CONTROLS_PC.map((item) => (
                <li
                  key={item.keys}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line/80 bg-bg/60 px-3.5 py-2.5 text-sm transition-colors hover:border-cyan/30"
                >
                  <kbd className="shrink-0 rounded-lg border border-slate-600 bg-slate-800/90 px-2.5 py-1 text-xs font-bold text-cyan shadow-sm">
                    {item.keys}
                  </kbd>
                  <span className="text-right text-slate-200">{item.action}</span>
                </li>
              ))}
            </ul>
          </m.div>

          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-card to-surface/90 p-6 shadow-xl shadow-black/15 transition-colors hover:border-accent/35"
          >
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-accent/70 to-transparent"
            />
            <div className="mb-5 flex items-center gap-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/25 bg-accent/15 text-accent">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <h3 className="m-0 text-lg font-bold text-white">
                  Trên Điện Thoại (iPhone &amp; Android)
                </h3>
                <p className="m-0 text-xs text-muted">
                  Nên cài về màn hình chính (PWA) để chơi toàn màn hình
                </p>
              </div>
            </div>

            <ul className="m-0 list-none space-y-2.5 p-0">
              {CONTROLS_MOBILE.map((item) => (
                <li
                  key={item.keys}
                  className="flex flex-col gap-1 rounded-xl border border-line/80 bg-bg/60 px-3.5 py-2.5 text-sm transition-colors hover:border-amber-400/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-bold text-amber-300">{item.keys}</span>
                  <span className="text-slate-200 sm:text-right">
                    {item.action}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4">
              <Link
                href="/cai-dat-pwa"
                onClick={playClick}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan no-underline hover:underline"
              >
                <span>Hướng dẫn cài Bang Bang lên màn hình chính iPhone/Android</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </m.div>
        </div>
      </div>
    </section>
  );
}
