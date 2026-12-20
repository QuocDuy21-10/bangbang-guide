"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Search, Shield, Sparkles } from "lucide-react";
import {
  BASIC_GAME_TANKS,
  KITTED_GAME_TANKS,
  TANK_ROSTER,
  TOTAL_GAME_TANKS,
} from "@/data/tank-roster";
import { useSound } from "@/components/sound-provider";

export function TankRosterGrid() {
  const [rosterFilter, setRosterFilter] = useState<"all" | "kitted" | "basic">(
    "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const { playHover, playSelect } = useSound();

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TANK_ROSTER.filter((tank) => {
      if (rosterFilter === "kitted" && !tank.hasKit) return false;
      if (rosterFilter === "basic" && tank.hasKit) return false;
      if (
        q &&
        !tank.name.toLowerCase().includes(q) &&
        !String(tank.id).includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [rosterFilter, searchQuery]);

  return (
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
            <strong className="text-emerald-400">{KITTED_GAME_TANKS} xe</strong>{" "}
            đã có đủ bộ kỹ năng chiến đấu •{" "}
            <strong className="text-amber-300">{BASIC_GAME_TANKS} xe</strong>{" "}
            đang dùng bộ chiêu cơ bản (<code className="text-[11px]">BasicKit</code>).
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

      <div className="defer-roster-grid mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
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
  );
}
