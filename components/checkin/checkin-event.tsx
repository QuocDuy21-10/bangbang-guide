"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CalendarCheck, Gift, LogOut } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Calendar } from "@/components/checkin/calendar";
import { PrizeDialog } from "@/components/checkin/prize-dialog";
import { SPIN_MS, Wheel, turnTo } from "@/components/checkin/wheel";
import { PRIMARY } from "@/components/form-styles";
import { GameLogin } from "@/components/game-login";
import { useSound } from "@/components/sound-provider";
import { PRIZES, STREAK_GOALS } from "@/data/checkin";
import {
  SiteApiError,
  errorText,
  siteApi,
  type CheckinState,
  type Me,
} from "@/lib/site-client";

const PANEL =
  "rounded-3xl border border-line bg-card/90 p-5 shadow-xl shadow-black/15 sm:p-6";

const MESSAGE_MS = 10_000;

/** The calendar with its sign-in, and the wheel. `children` is the table of odds, drawn on the server. */
export function CheckinEvent({ children }: { children: ReactNode }) {
  const { playClick, playSelect } = useSound();
  const still = useReducedMotion() ?? false;
  const [ready, setReady] = useState(false);
  const [player, setPlayer] = useState<Me["player"]>(null);
  const [state, setState] = useState<CheckinState | null>(null);
  /** The month on show, YYYY-MM. */
  const [month, setMonth] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [angle, setAngle] = useState(0);
  const [won, setWon] = useState<string | null>(null);
  const spinButton = useRef<HTMLButtonElement>(null);

  const show = (next: CheckinState, shown = next.today.slice(0, 7)) => {
    setState(next);
    setMonth(shown);
  };

  const signedOut = () => {
    setPlayer(null);
    setState(null);
  };

  /** One request at a time; a session that ran out brings the sign-in back. */
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setNote(null);
    setError(null);
    try {
      await work();
    } catch (err) {
      if (err instanceof SiteApiError && err.code === "SESSION") signedOut();
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const enter = async (me: Me) => {
    if (me.player) {
      const first = await siteApi<CheckinState>("checkin");
      setState(first);
      setMonth(first.today.slice(0, 7));
    }
    setPlayer(me.player);
  };

  useEffect(() => {
    siteApi<Me>("me")
      .then(enter)
      .catch((err) => setError(errorText(err)))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!note && !error) return;
    const timer = setTimeout(() => {
      setNote(null);
      setError(null);
    }, MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [note, error]);

  const goTo = (to: string) =>
    run(async () =>
      show(await siteApi<CheckinState>(`checkin?month=${to}`), to)
    );

  const checkIn = () => {
    playClick();
    return run(async () => {
      const next = await siteApi<CheckinState & { gained: number }>(
        "checkin",
        {}
      );
      show(next);
      setNote(
        next.gained > 0
          ? `Điểm danh thành công, bạn nhận ${next.gained} lượt quay!`
          : "Hôm nay bạn đã điểm danh rồi."
      );
    });
  };

  const spin = () => {
    playClick();
    return run(async () => {
      let prize: string;
      try {
        const answer = await siteApi<{ prize: string; spins: number }>(
          "spin",
          {}
        );
        prize = answer.prize;
        setState((now) => now && { ...now, spins: answer.spins });
      } catch (err) {
        if (!(err instanceof SiteApiError) || err.code !== "NETWORK") throw err;
        // The spin may have gone through without its answer: show what is left of the spins.
        await siteApi<CheckinState>("checkin").then(show, () => undefined);
        throw new SiteApiError(
          err.code,
          "Không nhận được kết quả. Nếu lượt quay đã bị trừ, quà nằm trong Hòm thư trong game."
        );
      }
      const index = PRIZES.findIndex((p) => p.key === prize);
      if (index >= 0) setAngle((now) => turnTo(now, index));
      if (index >= 0 && !still)
        await new Promise((done) => setTimeout(done, SPIN_MS));
      playSelect();
      setWon(prize);
    });
  };

  const signOut = () =>
    run(async () => {
      await siteApi("logout", {});
      signedOut();
    });

  const checkedToday = state?.days.includes(state.today) ?? false;
  const lowLevel = !!player && !!state && player.level < state.minLevel;
  const canCheckIn =
    !!state && state.open && !lowLevel && !checkedToday && !busy;
  const spins = state?.spins ?? 0;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <section aria-labelledby="lich" className={PANEL}>
        <h2 id="lich" className="mt-0 mb-4 text-xl font-extrabold text-white">
          Lịch điểm danh
        </h2>

        {!ready && (
          <p className="m-0 text-sm text-muted">Đang kiểm tra đăng nhập...</p>
        )}
        {ready && !player && (
          <GameLogin onSignedIn={(me) => void run(() => enter(me))} />
        )}

        {player && state && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-bg/60 px-3.5 py-2.5 text-xs text-slate-300">
              <span>
                Xin chào <strong className="text-white">{player.name}</strong>
              </span>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line bg-card px-2.5 py-1 text-xs font-bold text-slate-200 transition-colors hover:border-slate-500 hover:bg-card-hover disabled:opacity-60"
                disabled={busy}
                onClick={() => void signOut()}
              >
                <LogOut aria-hidden className="h-3.5 w-3.5" />
                Đăng xuất
              </button>
            </div>

            {!state.open && (
              <p className="mt-0 mb-4 rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-2.5 text-sm text-gold">
                Sự kiện đang tạm dừng, quay lại sau nhé. Lượt quay của bạn vẫn
                được giữ.
              </p>
            )}

            <Calendar
              month={month}
              today={state.today}
              checked={state.days}
              busy={busy}
              onMonth={(to) => void goTo(to)}
              onCheckIn={canCheckIn ? () => void checkIn() : undefined}
            />

            {month === state.today.slice(0, 7) && (
              <div className="mt-5">
                {lowLevel ? (
                  <p className="m-0 text-sm text-gold">
                    Nhân vật cần đạt cấp {state.minLevel} để điểm danh.
                  </p>
                ) : (
                  <button
                    type="button"
                    className={`${PRIMARY} w-full`}
                    disabled={!canCheckIn}
                    onClick={() => void checkIn()}
                  >
                    <CalendarCheck aria-hidden className="h-4 w-4" />
                    {checkedToday
                      ? "Đã điểm danh hôm nay"
                      : "Điểm danh hôm nay"}
                  </button>
                )}
              </div>
            )}

            <h3 className="mt-6 mb-2 text-sm font-bold text-white">
              Chuỗi {state.streak} ngày liên tiếp
            </h3>
            <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 text-center text-xs">
              {STREAK_GOALS.map((goal) => (
                <li
                  key={goal.days}
                  className={`rounded-xl border px-2 py-2.5 ${
                    state.streak >= goal.days
                      ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                      : "border-line bg-bg/60 text-slate-300"
                  }`}
                >
                  <strong className="block text-sm">{goal.days} ngày</strong>+
                  {goal.spins} lượt quay
                  {state.streak >= goal.days && (
                    <span className="sr-only">, đã đạt</span>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section aria-labelledby="vong-quay" className={PANEL}>
        <h2
          id="vong-quay"
          className="mt-0 mb-4 text-xl font-extrabold text-white"
        >
          Vòng quay may mắn
        </h2>
        <Wheel angle={angle} />
        <button
          ref={spinButton}
          type="button"
          className={`${PRIMARY} mt-5 w-full`}
          disabled={busy || !state?.open || spins === 0}
          onClick={() => void spin()}
        >
          <Gift aria-hidden className="h-4 w-4" />
          {player ? `Quay (còn ${spins} lượt)` : "Đăng nhập để quay"}
        </button>
        {children}
      </section>

      {/* Fixed, because on a phone the two panels are screens apart. */}
      <div className="pointer-events-none fixed inset-x-4 top-20 z-40 mx-auto max-w-md text-center text-sm font-bold">
        <p
          role="status"
          className="m-0 rounded-2xl border border-emerald-400/50 bg-surface px-4 py-3 text-emerald-300 shadow-xl empty:hidden"
        >
          {note}
        </p>
        <p
          role="alert"
          className="m-0 rounded-2xl border border-red-400/50 bg-surface px-4 py-3 text-red-300 shadow-xl empty:hidden"
        >
          {error}
        </p>
      </div>

      {won && (
        <PrizeDialog
          prizeKey={won}
          still={still}
          onClose={() => {
            setWon(null);
            // The button was off during the spin, so the browser has nothing to give the focus back to.
            spinButton.current?.focus();
          }}
        />
      )}
    </div>
  );
}
