"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, LogOut, Send } from "lucide-react";
import {
  IMAGES_MAX,
  ImagePicker,
  type Shot,
} from "@/components/bug/image-picker";
import { PlacePicker } from "@/components/bug/place-picker";
import { FIELD, PRIMARY, SECONDARY } from "@/components/form-styles";
import { GameLogin } from "@/components/game-login";
import { useSound } from "@/components/sound-provider";
import { BUG_PLACES, type BugArea } from "@/data/bug-places";
import {
  SiteApiError,
  errorText,
  siteApi,
  type Me,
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

/** The report form with its sign-in, and the player's own reports. */
export function BugReport() {
  const { playClick } = useSound();
  const [view, setView] = useState<"loading" | "login" | "write">("loading");
  const [player, setPlayer] = useState<Me["player"]>(null);
  const [own, setOwn] = useState<OwnBug[]>([]);
  // The draft lives here, above the sign-in, so a session that runs out does not lose it.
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

  const enter = (me: Me) => {
    setError(null);
    setPlayer(me.player);
    setView(me.player ? "write" : "login");
    if (me.player)
      siteApi<{ rows: OwnBug[] }>("bugs").then(
        ({ rows }) => setOwn(rows),
        () => undefined // the list is a courtesy; the form works without it
      );
  };

  useEffect(() => {
    siteApi<Me>("me").then(enter, (err) => {
      setError(errorText(err));
      setView("login");
    });
  }, []);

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
        setPlayer(null);
        setView("login");
      }
      setError(errorText(err));
    } finally {
      setProgress(null);
    }
  };

  const upload = async (report: OwnBug) => {
    for (const [i, shot] of shots.entries()) {
      setProgress(`Đang gửi ảnh ${i + 1}/${shots.length}...`);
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

  const send = (e: FormEvent) => {
    e.preventDefault();
    void run("Đang gửi báo cáo...", async () => {
      setSent(null); // the last thank-you must not stand beside an error of this one
      const known = BUG_PLACES.find((p) => p.label === place.trim());
      const { report } = await siteApi<{ report: OwnBug }>("bugs", {
        area: known?.area ?? area ?? "other",
        place,
        body,
      });
      setSent(report);
      setOwn((all) => [report, ...all]);
      setPlace("");
      setBody("");
      await upload(report);
    });
  };

  const signOut = () =>
    run("Đang đăng xuất...", async () => {
      await siteApi("logout", {});
      setPlayer(null);
      setOwn([]);
      setSent(null);
      setView("login");
    });

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-line bg-card/90 p-5 shadow-xl shadow-black/15 sm:p-6">
        <div role="status">
          {view === "loading" && (
            <p className="m-0 text-sm text-muted">Đang kiểm tra đăng nhập...</p>
          )}
          {sent && view === "write" && !busy && (
            <p className="mt-0 mb-4 flex items-start gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-bold text-emerald-300">
              <CheckCircle2 aria-hidden className="h-5 w-5 shrink-0" />
              Đã gửi báo cáo #{sent.id}, cảm ơn bạn! Lỗi được duyệt sẽ có
              giftcode trong hòm thư game.
            </p>
          )}
        </div>

        {view === "login" && <GameLogin onSignedIn={enter} />}

        {view === "write" && player && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-bg/60 px-3.5 py-2.5 text-xs text-slate-300">
              <span>
                Báo lỗi với tên{" "}
                <strong className="text-white">{player.name}</strong>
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

            {unsent ? (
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
                  {progress ?? "Gửi báo lỗi"}
                </button>
              </form>
            )}
          </>
        )}

        <p
          role="alert"
          className="mt-3 mb-0 text-sm font-medium text-red-400 empty:hidden"
        >
          {error}
        </p>
      </div>

      {view === "write" && own.length > 0 && (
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
