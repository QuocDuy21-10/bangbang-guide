"use client";

import { m, useReducedMotion } from "motion/react";
import {
  Swords,
  Skull,
  Users,
  Gift,
  Wrench,
  Globe,
  Smartphone,
  Scale,
} from "lucide-react";
import { ACTIVITIES, FEATURES } from "@/data/game-content";
import { useSound } from "@/components/sound-provider";

const ACTIVITY_ICONS = [Swords, Skull, Users, Gift];
const FEATURE_ICONS = [Wrench, Globe, Smartphone, Scale];

export function ActivitiesFeatures() {
  const prefersReducedMotion = useReducedMotion();
  const { playHover } = useSound();

  return (
    <section id="hoat-dong" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <m.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.4 }}
        className="mb-10 text-center"
      >
        <p className="m-0 text-xs font-bold tracking-widest text-cyan uppercase">
          Đã triển khai trong game
        </p>
        <h2 className="mt-1 mb-2 text-2xl font-extrabold text-white sm:text-4xl">
          Hoạt Động &amp; Chức Năng Nổi Bật
        </h2>
        <p className="mx-auto m-0 max-w-2xl text-sm text-muted sm:text-base">
          Đầy đủ các chế độ chiến đấu, nâng cấp sức mạnh và kết nối cộng đồng
          để bạn thỏa sức trải nghiệm.
        </p>
      </m.div>

      {/* Activities */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ACTIVITIES.map((act, idx) => {
          const Icon = ACTIVITY_ICONS[idx % ACTIVITY_ICONS.length];
          return (
            <m.div
              key={act.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              onMouseEnter={playHover}
              className="group relative overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-card to-surface/90 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-cyan/45 hover:bg-card-hover hover:shadow-xl hover:shadow-cyan/10"
            >
              <div className="mb-3.5 flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/25 bg-accent/15 text-accent transition-transform duration-300 group-hover:scale-110">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-cyan/30 bg-cyan/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan">
                  {act.tag}
                </span>
              </div>
              <h3 className="mt-0 mb-1.5 text-base font-bold text-white">
                {act.title}
              </h3>
              <p className="m-0 text-xs leading-relaxed text-muted">
                {act.description}
              </p>
            </m.div>
          );
        })}
      </div>

      {/* Features */}
      <div className="grid gap-4 sm:grid-cols-2">
        {FEATURES.map((feat, idx) => {
          const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
          return (
            <m.div
              key={feat.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              onMouseEnter={playHover}
              className="group flex items-start gap-4 rounded-2xl border border-line bg-surface/80 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan/35 hover:bg-card/85 hover:shadow-lg hover:shadow-black/20"
            >
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan/25 bg-cyan/15 text-cyan transition-transform duration-300 group-hover:scale-105">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="mt-0 mb-1 text-base font-bold text-white">
                  {feat.title}
                </h3>
                <p className="m-0 text-sm leading-relaxed text-muted">
                  {feat.description}
                </p>
              </div>
            </m.div>
          );
        })}
      </div>
    </section>
  );
}
