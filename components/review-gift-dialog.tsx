"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Gift } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { PRIMARY, SECONDARY } from "@/components/form-styles";
import { useSound } from "@/components/sound-provider";
import { SiteApiError, errorText, siteApi } from "@/lib/site-client";

/**
 * Offers the spins a review earns: right after it is sent, and on the next visit for one written before.
 * "Để sau" lasts until the page is loaded again.
 */
export function ReviewGiftDialog() {
  const { me, player, refresh, handleSessionExpired } = useAuth();
  const { playClick } = useSound();
  const ref = useRef<HTMLDialogElement>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [claimed, setClaimed] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const gift = me?.reviewGift;
  const open =
    claimed !== null || (!!gift && !!player && dismissed !== player.name);

  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
  }, [open]);

  if (!open) return null;

  const tooLow = !!gift && !!player && player.level < gift.minLevel;

  /** Esc and both closing buttons come here. */
  const close = () => {
    setDismissed(player?.name ?? null);
    setClaimed(null);
    setError(null);
  };

  const claim = async () => {
    playClick();
    setBusy(true);
    setError(null);
    try {
      const { gained } = await siteApi<{ gained: number }>("review-gift", {});
      setClaimed(gained);
      // A new `me` also makes the check-in page read its spins again.
      void refresh();
    } catch (err) {
      // Signing out here takes this dialog away, so the sign-in form is not under it.
      if (err instanceof SiteApiError && err.code === "SESSION")
        handleSessionExpired();
      else setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={ref}
      onClose={close}
      aria-labelledby="qua-danh-gia"
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-3xl border border-gold/50 bg-surface p-6 text-center text-text backdrop:bg-black/70"
    >
      <p className="m-0 text-sm font-bold tracking-wider text-gold uppercase">
        {claimed === null ? "Quà cảm ơn đánh giá" : "Nhận quà thành công!"}
      </p>
      <Gift aria-hidden className="mx-auto my-4 h-20 w-20 text-gold" />
      <h2 id="qua-danh-gia" className="m-0 text-2xl font-extrabold text-white">
        {claimed ?? gift?.spins} lượt quay may mắn
      </h2>
      <p className="mt-3 mb-5 text-sm text-slate-300">
        {claimed !== null
          ? "Lượt quay đã được cộng vào Vòng quay may mắn."
          : tooLow
            ? `Đạt cấp ${gift?.minLevel} để nhận quà. Lượt quay vẫn chờ bạn.`
            : "Cảm ơn bạn đã đánh giá Bang Bang Flash. Nhận lượt quay và thử vận may nhé!"}
      </p>
      <div className="flex flex-wrap justify-center gap-2.5">
        {claimed === null ? (
          <>
            {!tooLow && (
              <button
                type="button"
                className={PRIMARY}
                disabled={busy}
                onClick={() => void claim()}
              >
                {busy ? "Đang nhận..." : "Nhận quà"}
              </button>
            )}
            <button
              type="button"
              className={SECONDARY}
              disabled={busy}
              onClick={() => ref.current?.close()}
            >
              Để sau
            </button>
          </>
        ) : (
          <>
            <Link
              href="/diem-danh"
              className={`${PRIMARY} no-underline`}
              onClick={() => ref.current?.close()}
            >
              Đi quay ngay
            </Link>
            <button
              type="button"
              className={SECONDARY}
              onClick={() => ref.current?.close()}
            >
              Đóng
            </button>
          </>
        )}
      </div>
      <p role="alert" className="mt-3 mb-0 text-sm font-medium text-red-400 empty:hidden">
        {error}
      </p>
    </dialog>
  );
}
