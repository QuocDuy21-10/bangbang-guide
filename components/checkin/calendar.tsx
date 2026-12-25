"use client";

import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { CHECKIN_FROM } from "@/data/checkin";

type DayState = "checked" | "missed" | "today" | "blank";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const LABEL: Record<DayState, string> = {
  checked: "đã điểm danh",
  missed: "chưa điểm danh",
  today: "hôm nay, chưa điểm danh",
  blank: "",
};
const LOOK: Record<DayState, string> = {
  checked: "border-emerald-400/50 bg-emerald-500/20 text-emerald-200",
  missed: "border-red-400/30 bg-red-500/10 text-red-300",
  today: "border-cyan bg-cyan/15 text-white ring-2 ring-cyan/40",
  blank: "border-transparent text-slate-500",
};
const ARROW =
  "inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-line bg-card text-slate-200 transition-colors hover:bg-card-hover disabled:cursor-default disabled:opacity-40";

const pad = (n: number): string => String(n).padStart(2, "0");

function stateOf(day: string, today: string, checked: string[]): DayState {
  if (checked.includes(day)) return "checked";
  if (day === today) return "today";
  return day < today && day >= CHECKIN_FROM ? "missed" : "blank";
}

/** One month, Monday first. Days are YYYY-MM-DD texts, which compare as dates and know no time zone. */
export function Calendar({
  month,
  today,
  checked,
  busy,
  onMonth,
  onCheckIn,
}: {
  month: string;
  today: string;
  checked: string[];
  busy: boolean;
  onMonth: (month: string) => void;
  /** Left out while today cannot be checked in. */
  onCheckIn?: () => void;
}) {
  const [year, mon] = month.split("-").map(Number);
  const firstYear = Number(CHECKIN_FROM.slice(0, 4));
  const lastYear = Number(today.slice(0, 4));
  const length = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const before = (new Date(Date.UTC(year, mon - 1, 1)).getUTCDay() + 6) % 7;
  const step = (by: number) => {
    const to = new Date(Date.UTC(year, mon - 1 + by, 1));
    onMonth(`${to.getUTCFullYear()}-${pad(to.getUTCMonth() + 1)}`);
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Tháng trước"
          className={ARROW}
          disabled={busy || (year === firstYear && mon === 1)}
          onClick={() => step(-1)}
        >
          <ChevronLeft aria-hidden className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-base font-extrabold text-white">
          <span aria-live="polite">Tháng {mon}</span>
          <select
            aria-label="Năm"
            value={year}
            disabled={busy}
            onChange={(e) => onMonth(`${e.target.value}-${pad(mon)}`)}
            className="cursor-pointer rounded-lg border border-line bg-bg px-2 py-1 text-base text-white"
          >
            {Array.from({ length: lastYear - firstYear + 1 }, (_, i) => (
              <option key={i}>{firstYear + i}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          aria-label="Tháng sau"
          className={ARROW}
          disabled={busy || (year === lastYear && mon === 12)}
          onClick={() => step(1)}
        >
          <ChevronRight aria-hidden className="h-5 w-5" />
        </button>
      </div>

      <div
        aria-hidden
        className="mb-1.5 grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-muted"
      >
        {WEEKDAYS.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <ol className="m-0 grid list-none grid-cols-7 gap-1.5 p-0">
        {Array.from({ length }, (_, i) => {
          const day = `${month}-${pad(i + 1)}`;
          const state = stateOf(day, today, checked);
          return (
            <li
              key={day}
              style={i === 0 ? { gridColumnStart: before + 1 } : undefined}
              aria-current={day === today ? "date" : undefined}
              className={`flex aspect-square flex-col items-center justify-center rounded-lg border text-sm font-bold ${LOOK[state]}`}
            >
              {state === "today" && onCheckIn ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onCheckIn}
                  aria-label={`Điểm danh hôm nay, ngày ${i + 1}`}
                  className="h-full w-full cursor-pointer"
                >
                  {i + 1}
                </button>
              ) : (
                i + 1
              )}
              {state === "checked" && <Check aria-hidden className="h-4 w-4" />}
              {state === "missed" && <X aria-hidden className="h-4 w-4" />}
              {LABEL[state] && !(state === "today" && onCheckIn) && (
                <span className="sr-only">, {LABEL[state]}</span>
              )}
            </li>
          );
        })}
      </ol>

      <ul className="mt-3 mb-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-slate-300">
        <li className="flex items-center gap-1.5">
          <Check aria-hidden className="h-3.5 w-3.5 text-emerald-300" />
          Đã điểm danh
        </li>
        <li className="flex items-center gap-1.5">
          <X aria-hidden className="h-3.5 w-3.5 text-red-300" />
          Chưa điểm danh
        </li>
      </ul>
    </div>
  );
}
