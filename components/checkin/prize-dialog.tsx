"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Fireworks } from "@/components/checkin/fireworks";
import { PRIMARY, SECONDARY } from "@/components/form-styles";
import { JACKPOT, PRIZES, prizePicture } from "@/data/checkin";
import { GAME_URL } from "@/data/game-content";

/** Opens as soon as it is rendered; Esc and both buttons close it. */
export function PrizeDialog({
  prizeKey,
  owned,
  still,
  onClose,
}: {
  prizeKey: string;
  /** A skin the character already has: the server mailed coins instead. */
  owned?: boolean;
  still: boolean;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const prize = PRIZES.find((p) => p.key === prizeKey);
  const jackpot = prizeKey === JACKPOT;

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="qua-trung"
      className="m-auto w-[min(26rem,calc(100vw-2rem))] overflow-visible rounded-3xl border border-gold/50 bg-surface p-6 text-center text-text backdrop:bg-black/70"
    >
      {jackpot && !still && <Fireworks />}
      <p className="m-0 text-sm font-bold tracking-wider text-gold uppercase">
        {jackpot ? "Giải độc đắc!" : "Chúc mừng!"}
      </p>
      {prize && (
        <Image
          src={prizePicture(prize.key)}
          alt=""
          width={112}
          height={112}
          className="mx-auto my-3 h-28 w-28 object-contain"
        />
      )}
      <h2 id="qua-trung" className="m-0 text-2xl font-extrabold text-white">
        {prize ? `${prize.count} ${prize.name}` : "Bạn đã trúng quà"}
      </h2>
      {owned && (
        <p className="mt-3 mb-0 text-sm font-bold text-gold">
          Bạn đã có skin này nên được đổi thành 1.000.000 Bạc.
        </p>
      )}
      <p className="mt-3 mb-5 text-sm text-slate-300">
        Quà đã được gửi về <strong className="text-white">Hòm thư</strong> trong
        game. Vào game nhận trong 30 ngày, quá hạn thư sẽ mất.
      </p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          className={PRIMARY}
          onClick={() => ref.current?.close()}
        >
          Tuyệt vời
        </button>
        <a
          href={GAME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${SECONDARY} no-underline`}
        >
          Vào game
        </a>
      </div>
    </dialog>
  );
}
