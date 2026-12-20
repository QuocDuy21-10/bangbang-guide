"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { BANNER_SLIDES } from "@/data/game-content";
import { useSound } from "@/components/sound-provider";

export function BannerCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { playClick, playHover, playLaunch, playSelect } = useSound();

  useEffect(() => {
    if (paused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, prefersReducedMotion]);

  const current = BANNER_SLIDES[index];
  const isExternal = current.ctaHref.startsWith("http");

  const goTo = (nextIdx: number) => {
    playSelect();
    setIndex((nextIdx + BANNER_SLIDES.length) % BANNER_SLIDES.length);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-end justify-between gap-4">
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
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative overflow-hidden rounded-3xl border border-line bg-card shadow-xl"
      >
        <div className="relative aspect-[16/9] max-h-[460px] w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="absolute inset-0"
            >
              <Image
                src={current.image}
                alt={current.title}
                fill
                sizes="(max-width: 1200px) 100vw, 1152px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/55 to-transparent sm:bg-gradient-to-r sm:from-bg/95 sm:via-bg/65 sm:to-transparent" />
            </motion.div>
          </AnimatePresence>

          <div className="relative z-10 flex h-full flex-col justify-end p-5 sm:max-w-xl sm:justify-center sm:p-10">
            <span className="mb-2.5 inline-block w-fit rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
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
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white no-underline transition-transform hover:scale-[1.03]"
                >
                  <span>{current.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              ) : (
                <Link
                  href={current.ctaHref}
                  onClick={playClick}
                  onMouseEnter={playHover}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan px-5 py-2.5 text-sm font-bold text-slate-950 no-underline transition-transform hover:scale-[1.03]"
                >
                  <span>{current.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 border-t border-line bg-surface/80 py-3">
          {BANNER_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Chọn banner ${idx + 1}: ${slide.title}`}
              className={`h-2.5 cursor-pointer rounded-full transition-all ${
                idx === index
                  ? "w-8 bg-cyan"
                  : "w-2.5 bg-slate-600 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
