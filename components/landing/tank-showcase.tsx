"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { m, useReducedMotion } from "motion/react";
import { Flame, Shield, Zap } from "lucide-react";
import { TANKS } from "@/data/game-content";
import { useSound } from "@/components/sound-provider";

const TankRosterGrid = dynamic(() =>
  import("./tank-roster-grid").then((mod) => mod.TankRosterGrid)
);

function StatBar({
  label,
  value,
  colorClass,
  icon,
}: {
  label: string;
  value: number;
  colorClass: string;
  icon: React.ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 text-slate-300">
          {icon}
          {label}
        </span>
        <span className="font-bold text-white tabular-nums">{value}/100</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-800/90">
        <m.div
          initial={
            prefersReducedMotion ? { scaleX: value / 100 } : { scaleX: 0 }
          }
          animate={{ scaleX: value / 100 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className={`h-full w-full origin-left rounded-full ${colorClass}`}
        />
      </div>
    </div>
  );
}

export function TankShowcase() {
  const [selectedId, setSelectedId] = useState(TANKS[0].id);
  const { playHover, playSelect } = useSound();
  const prefersReducedMotion = useReducedMotion();

  const selected = TANKS.find((t) => t.id === selectedId) ?? TANKS[0];

  return (
    <section id="kho-tank" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <m.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.4 }}
        className="mb-8 text-center"
      >
        <p className="m-0 text-xs font-bold tracking-widest text-cyan uppercase">
          Bộ sưu tập chiến tăng
        </p>
        <h2 className="mt-1 mb-2 text-2xl font-extrabold text-white sm:text-4xl">
          Chọn Chiến Tăng — Làm Chủ Kỹ Năng
        </h2>
        <p className="mx-auto m-0 max-w-2xl text-sm text-muted sm:text-base">
          Mỗi xe tăng đều có tạo hình riêng và bộ 4 kỹ năng chiến đấu độc đáo.
          Bấm vào từng xe để xem chỉ số và chiêu thức!
        </p>
      </m.div>

      {/* Tank selector cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {TANKS.map((tank, idx) => {
          const isActive = tank.id === selected.id;
          return (
            <m.button
              key={tank.id}
              type="button"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              onClick={() => {
                playSelect();
                setSelectedId(tank.id);
              }}
              onMouseEnter={playHover}
              aria-pressed={isActive}
              className={`group relative cursor-pointer overflow-hidden rounded-2xl border p-3 text-left transition-all duration-300 ${
                isActive
                  ? "-translate-y-0.5 border-cyan bg-card-hover shadow-xl shadow-cyan/15"
                  : "border-line bg-card hover:-translate-y-0.5 hover:border-slate-500 hover:bg-card-hover/70"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-cyan via-sky-300 to-cyan"
                />
              )}
              <div className="relative mb-2.5 aspect-square overflow-hidden rounded-xl bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.16),rgba(15,23,42,0.92)_72%)]">
                <Image
                  src={tank.image}
                  alt={tank.name}
                  fill
                  sizes="(max-width: 640px) 45vw, 240px"
                  className="object-contain p-2 transition-transform duration-300 group-hover:scale-108"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-block rounded-md bg-gradient-to-r ${tank.roleColor} px-2 py-0.5 text-[10px] font-bold text-slate-950`}
                >
                  {tank.role}
                </span>
                {isActive && (
                  <span className="h-2 w-2 rounded-full bg-cyan shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                )}
              </div>
              <h3 className="mt-1.5 mb-0 text-sm font-extrabold text-white sm:text-base">
                {tank.name}
              </h3>
              <p className="m-0 text-xs text-muted">{tank.subtitle}</p>
            </m.button>
          );
        })}
      </div>

      {/* Selected tank detail panel */}
      <m.div
        key={selected.id}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="mt-6 grid gap-6 rounded-3xl border border-cyan/30 bg-gradient-to-br from-card via-card to-surface/90 p-5 shadow-2xl shadow-black/20 sm:p-7 lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between gap-5 lg:col-span-5">
          <div className="flex items-center gap-4">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-cyan/35 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.2),rgba(15,23,42,0.92)_72%)] shadow-inner sm:h-28 sm:w-28">
              <Image
                src={selected.image}
                alt={selected.name}
                fill
                sizes="112px"
                className="object-contain p-1.5"
              />
            </div>
            <div>
              <span
                className={`inline-block rounded-md bg-gradient-to-r ${selected.roleColor} px-2.5 py-0.5 text-xs font-bold text-slate-950`}
              >
                {selected.role}
              </span>
              <h3 className="mt-1.5 mb-1 text-2xl font-extrabold text-white">
                {selected.name}
              </h3>
              <p className="m-0 text-xs font-medium text-cyan">
                {selected.subtitle}
              </p>
            </div>
          </div>

          <p className="m-0 text-sm leading-relaxed text-slate-300">
            {selected.description}
          </p>

          <div className="space-y-3 rounded-2xl border border-line bg-surface/80 p-4">
            <StatBar
              label="Tấn công"
              value={selected.stats.attack}
              colorClass="bg-gradient-to-r from-red-500 to-orange-400"
              icon={<Flame className="h-3.5 w-3.5 text-orange-400" />}
            />
            <StatBar
              label="Phòng thủ"
              value={selected.stats.defense}
              colorClass="bg-gradient-to-r from-emerald-500 to-teal-400"
              icon={<Shield className="h-3.5 w-3.5 text-emerald-400" />}
            />
            <StatBar
              label="Tốc độ"
              value={selected.stats.speed}
              colorClass="bg-gradient-to-r from-cyan-500 to-sky-400"
              icon={<Zap className="h-3.5 w-3.5 text-cyan" />}
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <h4 className="mt-0 mb-3 text-sm font-bold tracking-wider text-cyan uppercase">
            Bộ 4 Kỹ Năng Chiến Đấu
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {selected.skills.map((skill) => (
              <div
                key={skill.key}
                className="rounded-2xl border border-line bg-surface/85 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan/40 hover:bg-card-hover/60"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{skill.name}</span>
                  <kbd className="rounded-lg border border-cyan/35 bg-cyan/10 px-2 py-0.5 text-[11px] font-bold text-cyan">
                    {skill.key}
                  </kbd>
                </div>
                <p className="m-0 text-xs leading-relaxed text-muted">
                  {skill.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </m.div>

      {/* Full 95-tank roster synced from BangBang docs-local/remain-pvp.md */}
      <TankRosterGrid />
    </section>
  );
}
