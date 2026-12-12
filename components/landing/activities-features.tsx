"use client";

import { motion, useReducedMotion } from "motion/react";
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
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-8 text-center">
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
      </div>

      {/* Activities */}
      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ACTIVITIES.map((act, idx) => {
          const Icon = ACTIVITY_ICONS[idx % ACTIVITY_ICONS.length];
          return (
            <motion.div
              key={act.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              onMouseEnter={playHover}
              className="group rounded-2xl border border-line bg-card p-5 transition-colors hover:border-cyan/45 hover:bg-card-hover"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent transition-transform group-hover:scale-110">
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
            </motion.div>
          );
        })}
      </div>

      {/* Features */}
      <div className="grid gap-4 sm:grid-cols-2">
        {FEATURES.map((feat, idx) => {
          const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
          return (
            <motion.div
              key={feat.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              onMouseEnter={playHover}
              className="flex items-start gap-4 rounded-2xl border border-line bg-surface/75 p-5 transition-colors hover:border-slate-500"
            >
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan/15 text-cyan">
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
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
