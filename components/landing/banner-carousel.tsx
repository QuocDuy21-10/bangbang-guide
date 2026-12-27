"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { BANNER_SLIDES } from "@/data/game-content";
import { useSound } from "@/components/sound-provider";

const AUTOPLAY_MS = 5500;

export function BannerCarousel() {
  const [index, setIndex] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { playClick, playHover, playLaunch, playSelect } = useSound();

  const isPaused = hoverPaused || manualPaused || Boolean(prefersReducedMotion);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const current = BANNER_SLIDES[index];
  const isExternal = current.ctaHref.startsWith("http");

  const goTo = (nextIdx: number) => {
    playSelect();
    setIndex((nextIdx + BANNER_SLIDES.length) % BANNER_SLIDES.length);
  };

  return (
    <section id="kham-pha" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="m-0 text-xs font-bold tracking-widest text-cyan uppercase">
            Khám phá chiến trường
          </p>
          <h2 className="mt-1 mb-0 text-2xl font-extrabold text-white sm:text-3xl">
            Bầu Không Khí Rực Lửa Trong Game
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              setManualPaused((v) => !v);
            }}
            aria-label={
              manualPaused ? "Tiếp tục trình chiếu banner" : "Tạm dừng trình chiếu banner"
            }
            title={manualPaused ? "Tiếp tục" : "Tạm dừng"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-line bg-card text-slate-200 transition-colors hover:border-cyan/50 hover:bg-card-hover hover:text-cyan"
          >
            {manualPaused ? (
              <Play className="h-4 w-4" />
            ) : (
              <Pause className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Banner trước"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-line bg-card text-white transition-colors hover:border-cyan/50 hover:bg-card-hover"
          >
            <ChevronLeft className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Banner tiếp theo"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-line bg-card text-white transition-colors hover:border-cyan/50 hover:bg-card-hover"
          >
            <ChevronRight className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Hình ảnh nổi bật trong game"
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
        className="relative overflow-hidden rounded-3xl border border-line bg-card shadow-2xl shadow-black/25"
      >
        <div className="relative aspect-[16/9] max-h-[460px] w-full">
          <AnimatePresence mode="wait">
            <m.div
              key={current.id}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <Image
                src={current.image}
                alt={current.title}
                fill
                sizes="(max-width: 1200px) 100vw, 1152px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-transparent sm:bg-gradient-to-r sm:from-bg/95 sm:via-bg/65 sm:to-transparent" />
            </m.div>
          </AnimatePresence>

          <div className="relative z-10 flex h-full flex-col justify-end p-5 sm:max-w-xl sm:justify-center sm:p-10">
            <AnimatePresence mode="wait">
              <m.div
                key={current.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                <span className="mb-2.5 inline-block w-fit rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300 backdrop-blur-sm">
                  {current.badge}
                </span>
                <h3 className="m-0 text-xl leading-snug font-extrabold text-white sm:text-3xl">
                  {current.title}
                </h3>
                <p className="mt-2.5 mb-5 text-sm leading-relaxed text-slate-200 sm:text-base">
                  {current.description}
                </p>
                <div>
                  {isExternal ? (
                    <a
                      href={current.ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={playLaunch}
                      onMouseEnter={playHover}
                      className="cta-sheen inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent to-orange-500 px-5 py-2.5 text-sm font-bold text-white no-underline shadow-lg shadow-accent/25 transition-transform hover:scale-[1.03]"
                    >
                      <span>{current.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  ) : (
                    <Link
                      href={current.ctaHref}
                      onClick={playClick}
                      onMouseEnter={playHover}
                      className="inline-flex items-center gap-2 rounded-xl bg-cyan px-5 py-2.5 text-sm font-bold text-slate-950 no-underline shadow-lg shadow-cyan/20 transition-transform hover:scale-[1.03]"
                    >
                      <span>{current.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </m.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Autoplay progress bar */}
        <div className="h-0.5 w-full overflow-hidden bg-slate-800/80">
          {!isPaused && (
            <m.div
              key={`${current.id}-${manualPaused ? "p" : "r"}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: AUTOPLAY_MS / 1000, ease: "linear" }}
              className="h-full w-full origin-left bg-gradient-to-r from-cyan to-amber-300"
            />
          )}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line bg-surface/85 px-5 py-3">
          <span className="text-xs font-semibold text-muted tabular-nums">
            {index + 1} / {BANNER_SLIDES.length}
          </span>
          <div className="flex items-center justify-center gap-2">
            {BANNER_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Chọn banner ${idx + 1}: ${slide.title}`}
                aria-current={idx === index ? "true" : undefined}
                className={`h-2.5 cursor-pointer rounded-full transition-all duration-300 ${
                  idx === index
                    ? "w-8 bg-cyan shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                    : "w-2.5 bg-slate-600 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
          <span className="hidden text-xs text-muted sm:inline">
            {manualPaused ? "Đã tạm dừng" : "Tự động chuyển"}
          </span>
        </div>
      </div>
    </section>
  );
}
