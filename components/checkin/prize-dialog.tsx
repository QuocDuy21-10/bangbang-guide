"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Fireworks } from "@/components/checkin/fireworks";
import { PRIMARY, SECONDARY } from "@/components/form-styles";
import { JACKPOT, PRIZES, prizePicture } from "@/data/checkin";
import { GAME_URL } from "@/data/game-content";
import type { SpinPrize } from "@/lib/site-client";

function OnePrize({ prize: key, owned }: SpinPrize) {
  const prize = PRIZES.find((p) => p.key === key);
  return (
    <>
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
    </>
  );
}

function PrizeGrid({ prizes }: { prizes: SpinPrize[] }) {
  return (
    <>
      <h2 id="qua-trung" className="m-0 text-2xl font-extrabold text-white">
        Bạn nhận {prizes.length} phần quà
      </h2>
      <ul className="m-0 mt-4 grid max-h-[50dvh] list-none grid-cols-2 gap-2 overflow-y-auto p-0 sm:grid-cols-5">
        {prizes.map(({ prize: key, owned }, i) => {
          const prize = PRIZES.find((p) => p.key === key);
          return (
            <li
              key={i}
              className={`rounded-xl border px-2 py-2.5 text-xs ${
                key === JACKPOT
                  ? "border-gold bg-gold/15"
                  : "border-line bg-bg/60"
              }`}
            >
              {prize ? (
                <>
                  <Image
                    src={prizePicture(prize.key)}
                    alt=""
                    width={48}
                    height={48}
                    className="mx-auto mb-1.5 h-12 w-12 object-contain"
                  />
                  <strong className="block text-sm text-white">
                    {prize.count}
                  </strong>
                  {prize.name}
                </>
              ) : (
                "Quà bí ẩn, xem trong Hòm thư"
              )}
              {owned && (
                <span className="mt-1 block font-bold text-gold">
                  Đổi thành 1.000.000 Bạc
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Opens as soon as it is rendered; Esc and both buttons close it. */
export function PrizeDialog({
  prizes,
  still,
  onClose,
}: {
  /** One, or the ten of a fast spin, the rarest first. */
  prizes: SpinPrize[];
  still: boolean;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const many = prizes.length > 1;
  const jackpot = prizes.some((p) => p.prize === JACKPOT);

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
      className={`m-auto ${many ? "w-[min(44rem,calc(100vw-2rem))]" : "w-[min(26rem,calc(100vw-2rem))]"} overflow-visible rounded-3xl border border-gold/50 bg-surface p-6 text-center text-text backdrop:bg-black/70`}
    >
      {jackpot && !still && <Fireworks />}
      <p className="m-0 text-sm font-bold tracking-wider text-gold uppercase">
        {jackpot ? "Giải độc đắc!" : "Chúc mừng!"}
      </p>
      {many ? <PrizeGrid prizes={prizes} /> : <OnePrize {...prizes[0]} />}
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
