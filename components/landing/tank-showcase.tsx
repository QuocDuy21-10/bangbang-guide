"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Flame, Search, Shield, Sparkles, Zap } from "lucide-react";
import { TANKS } from "@/data/game-content";
import {
  BASIC_GAME_TANKS,
  KITTED_GAME_TANKS,
  TANK_ROSTER,
  TOTAL_GAME_TANKS,
} from "@/data/tank-roster";
import { useSound } from "@/components/sound-provider";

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
        <span className="text-white">{value}/100</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
        <motion.div
          initial={prefersReducedMotion ? { width: `${value}%` } : { width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className={`h-full rounded-full ${colorClass}`}
        />
      </div>
    </div>
  );
}

export function TankShowcase() {
  const [selectedId, setSelectedId] = useState(TANKS[0].id);
  const [rosterFilter, setRosterFilter] = useState<"all" | "kitted" | "basic">(
    "all",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const { playHover, playSelect } = useSound();
  const prefersReducedMotion = useReducedMotion();

  const selected = TANKS.find((t) => t.id === selectedId) ?? TANKS[0];

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TANK_ROSTER.filter((tank) => {
      if (rosterFilter === "kitted" && !tank.hasKit) return false;
      if (rosterFilter === "basic" && tank.hasKit) return false;
      if (q && !tank.name.toLowerCase().includes(q) && !String(tank.id).includes(q)) {
        return false;
      }
      return true;
    });
  }, [rosterFilter, searchQuery]);

  return (
    <section id="kho-tank" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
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
      </div>

      {/* Tank selector cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {TANKS.map((tank) => {
          const isActive = tank.id === selected.id;
          return (
            <button
              key={tank.id}
              type="button"
              onClick={() => {
                playSelect();
                setSelectedId(tank.id);
              }}
              onMouseEnter={playHover}
              className={`group cursor-pointer rounded-2xl border p-3 text-left transition-all ${
                isActive
                  ? "border-cyan bg-card-hover shadow-lg shadow-cyan/15"
                  : "border-line bg-card hover:border-slate-500 hover:bg-card-hover/60"
              }`}
            >
              <div className="relative mb-2.5 aspect-square overflow-hidden rounded-xl bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.14),rgba(15,23,42,0.92)_72%)]">
                <Image
                  src={tank.image}
                  alt={tank.name}
                  fill
                  sizes="(max-width: 640px) 45vw, 240px"
                  className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <span
                className={`inline-block rounded-md bg-gradient-to-r ${tank.roleColor} px-2 py-0.5 text-[10px] font-bold text-slate-950`}
              >
                {tank.role}
              </span>
              <h3 className="mt-1.5 mb-0 text-sm font-extrabold text-white sm:text-base">
                {tank.name}
              </h3>
              <p className="m-0 text-xs text-muted">{tank.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Selected tank detail panel */}
      <motion.div
        key={selected.id}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mt-6 grid gap-6 rounded-3xl border border-cyan/25 bg-card p-5 sm:p-7 lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between gap-5 lg:col-span-5">
          <div className="flex items-center gap-4">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-cyan/30 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.18),rgba(15,23,42,0.92)_72%)] sm:h-28 sm:w-28">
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

          <div className="space-y-3 rounded-2xl border border-line bg-surface/70 p-4">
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
                className="rounded-2xl border border-line bg-surface/80 p-4 transition-colors hover:border-cyan/35"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{skill.name}</span>
                  <kbd className="rounded-lg border border-cyan/30 bg-cyan/10 px-2 py-0.5 text-[11px] font-bold text-cyan">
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
      </motion.div>

      {/* Full 95-tank roster synced from BangBang docs-local/remain-pvp.md */}
      <div className="mt-8 rounded-3xl border border-line bg-surface/60 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="m-0 text-xs font-bold tracking-wider text-cyan uppercase">
                Toàn bộ kho xe trong game
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-cyan/30 bg-cyan/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan">
                <Sparkles className="h-3 w-3" />
                {TOTAL_GAME_TANKS} xe
              </span>
            </div>
            <h3 className="mt-1 mb-1 text-xl font-extrabold text-white sm:text-2xl">
              {TOTAL_GAME_TANKS} Chiến Tăng Đã Có Mặt Trong Client
            </h3>
            <p className="m-0 text-xs text-muted sm:text-sm">
              <strong className="text-emerald-400">{KITTED_GAME_TANKS} xe</strong> đã
              có đủ bộ kỹ năng chiến đấu •{" "}
              <strong className="text-amber-300">{BASIC_GAME_TANKS} xe</strong> đang
              dùng bộ chiêu cơ bản (<code className="text-[11px]">BasicKit</code>).
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên hoặc ID xe..."
                aria-label="Tìm kiếm xe tank"
                className="w-full rounded-xl border border-line bg-card py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-cyan focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: `Tất cả (${TOTAL_GAME_TANKS})` },
                  { id: "kitted", label: `Đủ chiêu (${KITTED_GAME_TANKS})` },
                  { id: "basic", label: `Cơ bản (${BASIC_GAME_TANKS})` },
                ] as const
              ).map((tab) => {
                const active = rosterFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playSelect();
                      setRosterFilter(tab.id);
                    }}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      active
                        ? "border-cyan bg-cyan/15 text-cyan"
                        : "border-line bg-card text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
          {filteredRoster.map((tank) => (
            <div
              key={tank.id}
              onMouseEnter={playHover}
              className="group flex flex-col items-center rounded-2xl border border-line bg-card/80 p-2 text-center transition-all hover:border-cyan/40 hover:bg-card-hover"
            >
              <div className="relative mb-1.5 flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.12),rgba(15,23,42,0.9)_75%)]">
                {tank.image ? (
                  <Image
                    src={tank.image}
                    alt={tank.name}
                    fill
                    sizes="(max-width: 640px) 28vw, 110px"
                    className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-110"
                  />
                ) : (
                  <Shield className="h-7 w-7 text-slate-600" />
                )}
              </div>
              <span className="line-clamp-2 w-full text-[11px] leading-tight font-semibold text-slate-100">
                {tank.name}
              </span>
              {!tank.hasKit && (
                <span className="mt-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                  BasicKit
                </span>
              )}
            </div>
          ))}
        </div>

        {filteredRoster.length === 0 && (
          <p className="mt-6 mb-0 text-center text-sm text-muted">
            Không tìm thấy xe tăng phù hợp với &ldquo;{searchQuery}&rdquo;.
          </p>
        )}
      </div>
    </section>
  );
}
