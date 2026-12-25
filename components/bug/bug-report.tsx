"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, LogIn, LogOut, Send } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import {
  IMAGES_MAX,
  ImagePicker,
  type Shot,
} from "@/components/bug/image-picker";
import { PlacePicker } from "@/components/bug/place-picker";
import { FIELD, PRIMARY, SECONDARY } from "@/components/form-styles";
import { useSound } from "@/components/sound-provider";
import { BUG_PLACES, type BugArea } from "@/data/bug-places";
import {
  SiteApiError,
  errorText,
  siteApi,
  type OwnBug,
} from "@/lib/site-client";

const BODY_MAX = 1000;

const STATUS: Record<OwnBug["status"], { label: string; look: string }> = {
  pending: { label: "Chờ duyệt", look: "border-line text-slate-300" },
  approved: { label: "Chờ sửa", look: "border-cyan/40 text-cyan" },
  fixing: { label: "Đang sửa", look: "border-gold/40 text-gold" },
  fixed: { label: "Đã sửa", look: "border-emerald-400/40 text-emerald-300" },
  rejected: { label: "Không duyệt", look: "border-red-400/40 text-red-300" },
};

const DAY = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  dateStyle: "short",
});

/** The report form (usable for drafting while signed out) and the player's own reports. */
export function BugReport() {
  const { playClick } = useSound();
  const { status, player, openAuth, signOut, handleSessionExpired } = useAuth();
  const [own, setOwn] = useState<OwnBug[]>([]);
  // The draft lives here so a sign-in or expired session never loses it.
  const [area, setArea] = useState<BugArea | null>(null);
  const [place, setPlace] = useState("");
  const [body, setBody] = useState("");
  const [shots, setShots] = useState<Shot[]>([]);
  /** The report just saved; while pictures are left, they go to it and no second report is made. */
  const [sent, setSent] = useState<OwnBug | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = progress !== null;
  const unsent = sent !== null && shots.length > 0;

  const draftRef = useRef({ area, place, body, shots });
  useEffect(() => {
    draftRef.current = { area, place, body, shots };
  }, [area, place, body, shots]);

  useEffect(() => {
    if (!player) return;
    let active = true;
    siteApi<{ rows: OwnBug[] }>("bugs").then(
      ({ rows }) => {
        if (active) setOwn(rows);
      },
      () => undefined // the list is a courtesy; the form works without it
    );
    return () => {
      active = false;
    };
  }, [player]);

  const drop = (shot: Shot) => {
    URL.revokeObjectURL(shot.url);
    setShots((all) => all.filter((s) => s !== shot));
  };

  const run = async (label: string, work: () => Promise<void>) => {
    playClick();
    setError(null);
    setProgress(label);
    try {
      await work();
    } catch (err) {
      if (err instanceof SiteApiError && err.code === "SESSION") {
        handleSessionExpired({
          reason:
            "Phiên đăng nhập đã hết hạn, đăng nhập lại để tiếp tục gửi báo cáo.",
        });
      }
      setError(errorText(err));
    } finally {
      setProgress(null);
    }
  };

  const upload = async (report: OwnBug, list: Shot[] = draftRef.current.shots) => {
    for (const [i, shot] of list.entries()) {
      setProgress(`Đang gửi ảnh ${i + 1}/${list.length}...`);
      const { images } = await siteApi<{ images: number }>(
        `bugs/${report.id}/images`,
        shot.blob
      );
      drop(shot);
      setOwn((all) =>
        all.map((bug) => (bug.id === report.id ? { ...bug, images } : bug))
      );
    }
  };

  const submitReport = () =>
    run("Đang gửi báo cáo...", async () => {
      const current = draftRef.current;
      setSent(null); // the last thank-you must not stand beside an error of this one
      const known = BUG_PLACES.find((p) => p.label === current.place.trim());
      const { report } = await siteApi<{ report: OwnBug }>("bugs", {
        area: known?.area ?? current.area ?? "other",
        place: current.place,
        body: current.body,
      });
      setSent(report);
      setOwn((all) => [report, ...all]);
      setPlace("");
      setBody("");
      await upload(report, current.shots);
    });

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!player) {
      playClick();
      openAuth("login", {
        reason: "Đăng nhập để gửi báo cáo lỗi của bạn và nhận quà trong hòm thư.",
        onSuccess: () => void submitReport(),
      });
      return;
    }
    void submitReport();
  };

  const handleSignOut = () =>
    run("Đang đăng xuất...", async () => {
      await signOut();
      setOwn([]);
      setSent(null);
    });

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-line bg-card/90 p-5 shadow-xl shadow-black/15 sm:p-6">
        <div role="status">
          {sent && !busy && (
            <p className="mt-0 mb-4 flex items-start gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-bold text-emerald-300">
              <CheckCircle2 aria-hidden className="h-5 w-5 shrink-0" />
              Đã gửi báo cáo #{sent.id}, cảm ơn bạn! Lỗi được duyệt sẽ có quà
              trong hòm thư game.
            </p>
          )}
        </div>

        {status === "loading" && (
          <p className="mt-0 mb-4 text-xs text-muted">
            Đang kiểm tra đăng nhập...
          </p>
        )}

        {status === "unauthenticated" && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-cyan/30 bg-cyan/10 px-3.5 py-3 text-xs text-sky-100">
            <span>
              Chưa đăng nhập — bạn vẫn có thể nhập nháp trước, đăng nhập để gửi
              báo lỗi và nhận quà trong hòm thư.
            </span>
            <button
              type="button"
              onClick={() => {
                playClick();
                openAuth("login", {
                  reason:
                    "Đăng nhập tài khoản game để gửi báo cáo lỗi và nhận quà.",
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
              Báo lỗi với tên{" "}
              <strong className="text-white">{player.name}</strong>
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

        {unsent && player ? (
          <div className="space-y-3">
            <p className="m-0 text-sm text-slate-200">
              Còn {shots.length} ảnh của báo cáo #{sent.id} chưa gửi được.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                className={PRIMARY}
                disabled={busy}
                onClick={() =>
                  void run("Đang gửi ảnh...", () => upload(sent))
                }
              >
                {progress ?? "Gửi lại ảnh"}
              </button>
              <button
                type="button"
                className={SECONDARY}
                disabled={busy}
                onClick={() => shots.forEach(drop)}
              >
                Bỏ qua ảnh
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={send} className="space-y-5">
            <PlacePicker
              value={place}
              area={area}
              onChange={setPlace}
              onArea={setArea}
            />
            <label className="block text-sm font-bold text-white">
              Mô tả lỗi
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
                maxLength={BODY_MAX}
                rows={5}
                placeholder="Bạn đang làm gì, chuyện gì xảy ra, có lặp lại được không?"
                className={`mt-1.5 resize-y ${FIELD}`}
              />
              <span className="mt-1 block text-right text-xs font-medium text-muted">
                {body.length}/{BODY_MAX}
              </span>
            </label>
            <ImagePicker
              shots={shots}
              onAdd={(more) =>
                setShots((all) => [...all, ...more].slice(0, IMAGES_MAX))
              }
              onRemove={drop}
            />
            <button type="submit" className={PRIMARY} disabled={busy}>
              <Send aria-hidden className="h-4 w-4" />
              {progress ?? (player ? "Gửi báo lỗi" : "Đăng nhập & gửi báo lỗi")}
            </button>
          </form>
        )}

        <p
          role="alert"
          className="mt-3 mb-0 text-sm font-medium text-red-400 empty:hidden"
        >
          {error}
        </p>
      </div>

      {player && own.length > 0 && (
        <section aria-labelledby="bao-cao-cua-ban">
          <h2
            id="bao-cao-cua-ban"
            className="mt-0 mb-3 text-lg font-extrabold text-white"
          >
            Báo cáo của bạn
          </h2>
          <ul className="m-0 list-none space-y-2 p-0">
            {own.map((bug) => (
              <li
                key={bug.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-card px-4 py-3 text-sm"
              >
                <span className="min-w-0 wrap-anywhere text-slate-200">
                  <strong className="text-white">#{bug.id}</strong> {bug.place}
                  <span className="block text-xs text-muted">
                    {DAY.format(new Date(bug.at))}
                    {bug.images > 0 && ` · ${bug.images} ảnh`}
                  </span>
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${STATUS[bug.status].look}`}
                >
                  {STATUS[bug.status].label}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
