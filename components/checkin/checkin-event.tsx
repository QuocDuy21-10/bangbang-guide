"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { CalendarCheck, Gift, LogIn, LogOut } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useAuth } from "@/components/auth/auth-provider";
import { Calendar } from "@/components/checkin/calendar";
import { PrizeDialog } from "@/components/checkin/prize-dialog";
import {
  FAST_MS,
  FAST_TURNS,
  SPIN_MS,
  Wheel,
  turnTo,
} from "@/components/checkin/wheel";
import { PRIMARY, SECONDARY } from "@/components/form-styles";
import { useSound } from "@/components/sound-provider";
import { CHECKIN_FROM, PRIZES, STREAK_GOALS } from "@/data/checkin";
import {
  SiteApiError,
  errorText,
  siteApi,
  type CheckinState,
  type SpinPrize,
} from "@/lib/site-client";
import { loadFileSounds } from "@/lib/sound";

const PANEL =
  "rounded-3xl border border-line bg-card/90 p-5 shadow-xl shadow-black/15 sm:p-6";

const MESSAGE_MS = 10_000;

function todayVN(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

const emptySubscribe = () => () => {};
let cachedClientToday: string | null = null;
function getClientToday(): string {
  cachedClientToday ??= todayVN();
  return cachedClientToday;
}

/** The calendar and the wheel. `children` is the table of odds, drawn on the server. */
export function CheckinEvent({ children }: { children: ReactNode }) {
  const { playClick } = useSound();
  const still = useReducedMotion() ?? false;
  const { status, player, openAuth, signOut, handleSessionExpired } = useAuth();
  const [state, setState] = useState<CheckinState | null>(null);
  /** The month on show, YYYY-MM; null uses the current month. */
  const guestToday = useSyncExternalStore(
    emptySubscribe,
    getClientToday,
    () => CHECKIN_FROM
  );
  const [month, setMonth] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [turn, setTurn] = useState({ angle: 0, ms: SPIN_MS });
  const [won, setWon] = useState<SpinPrize[] | null>(null);
  /** The spin button last pressed. */
  const pressed = useRef<HTMLButtonElement>(null);

  const show = (next: CheckinState, shown = next.today.slice(0, 7)) => {
    setState(next);
    setMonth(shown);
  };

  /** One request at a time; a session that ran out clears auth and opens the modal. */
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setNote(null);
    setError(null);
    try {
      await work();
    } catch (err) {
      if (err instanceof SiteApiError && err.code === "SESSION") {
        setState(null);
        handleSessionExpired({
          reason: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại để tiếp tục.",
        });
      }
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!player) return;
    let active = true;
    siteApi<CheckinState>("checkin")
      .then((first) => {
        if (!active) return;
        setState(first);
        setMonth(first.today.slice(0, 7));
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof SiteApiError && err.code === "SESSION") {
          handleSessionExpired();
        }
        setError(errorText(err));
      });
    return () => {
      active = false;
    };
  }, [player, handleSessionExpired]);

  useEffect(() => {
    if (!note && !error) return;
    const timer = setTimeout(() => {
      setNote(null);
      setError(null);
    }, MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [note, error]);

  const goTo = (to: string) => {
    if (!player) {
      setMonth(to);
      return;
    }
    void run(async () =>
      show(await siteApi<CheckinState>(`checkin?month=${to}`), to)
    );
  };

  const checkIn = () => {
    playClick();
    if (!player) {
      openAuth("login", {
        reason: "Đăng nhập tài khoản game để điểm danh và tích lũy lượt quay thưởng.",
      });
      return;
    }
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

  const spin = (button: HTMLButtonElement, ten = false) => {
    playClick();
    pressed.current = button;
    if (!player) {
      openAuth("login", {
        reason: "Đăng nhập tài khoản game để quay vòng quay may mắn.",
      });
      return;
    }
    loadFileSounds();
    return run(async () => {
      let prizes: SpinPrize[];
      try {
        const answer = ten
          ? await siteApi<{ prizes: SpinPrize[]; spins: number }>("spin10", {})
          : await siteApi<SpinPrize & { spins: number }>("spin", {});
        prizes = "prizes" in answer ? answer.prizes : [answer];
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
      const index = PRIZES.findIndex((p) => p.key === prizes[0].prize);
      const ms = ten ? FAST_MS : SPIN_MS;
      if (index >= 0)
        setTurn(({ angle }) => ({
          angle: turnTo(angle, index, ten ? FAST_TURNS : undefined),
          ms,
        }));
      if (index >= 0 && !still)
        await new Promise((done) => setTimeout(done, ms));
      setWon(prizes);
    });
  };

  const handleSignOut = () =>
    run(async () => {
      await signOut();
      setState(null);
    });

  const activeState = player ? state : null;
  const shownToday = activeState?.today ?? guestToday;
  const shownMonth = month ?? shownToday.slice(0, 7);
  const checkedToday = activeState?.days.includes(activeState.today) ?? false;
  const lowLevel = !!player && !!activeState && player.level < activeState.minLevel;
  const canCheckIn =
    !!activeState && activeState.open && !lowLevel && !checkedToday && !busy;
  const spins = activeState?.spins ?? 0;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <section aria-labelledby="lich" className={PANEL}>
        <h2 id="lich" className="mt-0 mb-4 text-xl font-extrabold text-white">
          Lịch điểm danh
        </h2>

        {status === "loading" && (
          <p className="m-0 mb-4 text-sm text-muted">
            Đang kiểm tra đăng nhập...
          </p>
        )}

        {status === "unauthenticated" && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-cyan/30 bg-cyan/10 px-3.5 py-3 text-xs text-sky-100">
            <span>
              Đăng nhập tài khoản game để điểm danh nhận lượt quay thưởng.
            </span>
            <button
              type="button"
              onClick={() => {
                playClick();
                openAuth("login", {
                  reason:
                    "Đăng nhập tài khoản game để điểm danh và tích lũy lượt quay thưởng.",
                });
              }}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-cyan/40 bg-cyan/20 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-cyan/30"
            >
              <LogIn aria-hidden className="h-3.5 w-3.5" />
              Đăng nhập
            </button>
          </div>
        )}

        {player && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-bg/60 px-3.5 py-2.5 text-xs text-slate-300">
            <span>
              Xin chào <strong className="text-white">{player.name}</strong>
            </span>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line bg-card px-2.5 py-1 text-xs font-bold text-slate-200 transition-colors hover:border-slate-500 hover:bg-card-hover disabled:opacity-60"
              disabled={busy}
              onClick={() => void handleSignOut()}
            >
              <LogOut aria-hidden className="h-3.5 w-3.5" />
              Đăng xuất
            </button>
          </div>
        )}

        {activeState && !activeState.open && (
          <p className="mt-0 mb-4 rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-2.5 text-sm text-gold">
            Sự kiện đang tạm dừng, quay lại sau nhé. Lượt quay của bạn vẫn được
            giữ.
          </p>
        )}

        <Calendar
          month={shownMonth}
          today={shownToday}
          checked={activeState?.days ?? []}
          busy={busy}
          onMonth={(to) => goTo(to)}
          onCheckIn={
            !player || canCheckIn ? () => void checkIn() : undefined
          }
        />

        {shownMonth === shownToday.slice(0, 7) && (
          <div className="mt-5">
            {!player ? (
              <button
                type="button"
                className={`${PRIMARY} w-full`}
                onClick={() => void checkIn()}
              >
                <LogIn aria-hidden className="h-4 w-4" />
                Đăng nhập để điểm danh
              </button>
            ) : lowLevel ? (
              <p className="m-0 text-sm text-gold">
                Nhân vật cần đạt cấp {activeState?.minLevel} để điểm danh.
              </p>
            ) : (
              <button
                type="button"
                className={`${PRIMARY} w-full`}
                disabled={!canCheckIn}
                onClick={() => void checkIn()}
              >
                <CalendarCheck aria-hidden className="h-4 w-4" />
                {checkedToday ? "Đã điểm danh hôm nay" : "Điểm danh hôm nay"}
              </button>
            )}
          </div>
        )}

        <h3 className="mt-6 mb-2 text-sm font-bold text-white">
          Chuỗi {activeState?.streak ?? 0} ngày liên tiếp
        </h3>
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 text-center text-xs">
          {STREAK_GOALS.map((goal) => {
            const reached = (activeState?.streak ?? 0) >= goal.days;
            return (
              <li
                key={goal.days}
                className={`rounded-xl border px-2 py-2.5 ${
                  reached
                    ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                    : "border-line bg-bg/60 text-slate-300"
                }`}
              >
                <strong className="block text-sm">{goal.days} ngày</strong>+
                {goal.spins} lượt quay
                {reached && <span className="sr-only">, đã đạt</span>}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="vong-quay" className={PANEL}>
        <h2
          id="vong-quay"
          className="mt-0 mb-4 text-xl font-extrabold text-white"
        >
          Vòng quay may mắn
        </h2>
        <Wheel {...turn} />
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            className={`${PRIMARY} flex-auto whitespace-nowrap`}
            disabled={
              player ? busy || !activeState?.open || spins === 0 : false
            }
            onClick={(e) => void spin(e.currentTarget)}
          >
            <Gift aria-hidden className="h-4 w-4" />
            {player ? `Quay (còn ${spins} lượt)` : "Đăng nhập để quay"}
          </button>
          {player && (
            <button
              type="button"
              className={`${SECONDARY} flex-auto whitespace-nowrap`}
              disabled={busy || !activeState?.open || spins < 10}
              onClick={(e) => void spin(e.currentTarget, true)}
            >
              <Gift aria-hidden className="h-4 w-4" />
              Quay 10 lượt
            </button>
          )}
        </div>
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
          prizes={won}
          still={still}
          onClose={() => {
            setWon(null);
            // The button was off during the spin, so the browser has nothing to give the focus back to.
            const button = pressed.current;
            // With fewer than ten spins left that button stays off: the one before it, for a single spin, is next best.
            const next = button?.disabled
              ? button.previousElementSibling
              : button;
            if (next instanceof HTMLElement) next.focus();
          }}
        />
      )}
    </div>
  );
}
