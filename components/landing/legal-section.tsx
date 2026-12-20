"use client";

import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { useSound } from "@/components/sound-provider";
import { GAME_DISPLAY_HOST } from "@/data/game-content";

export function LegalSection() {
  const { playClick, playHover } = useSound();

  return (
    <section id="phap-ly" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/35 via-card to-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              <span>TUYÊN BỐ PHÁP LÝ &amp; MỤC ĐÍCH HỌC TẬP</span>
            </div>

            <h2 className="mt-0 mb-2 text-xl font-extrabold text-white sm:text-2xl">
              Dự Án Học Tập Phi Thương Mại — Miễn Phí 100%
            </h2>

            <p className="m-0 text-sm leading-relaxed text-slate-300">
              Trang web và trò chơi tại{" "}
              <strong className="text-white">{GAME_DISPLAY_HOST}</strong> được
              xây dựng với mục đích duy nhất là{" "}
              <strong className="text-emerald-300">
                học tập, nghiên cứu kỹ thuật lập trình web/game
              </strong>{" "}
              và lưu giữ kỷ niệm tuổi thơ. Dự án{" "}
              <strong className="text-white">
                tuyệt đối không thu phí, không có cổng nạp tiền, không mua bán
                vật phẩm hay quy đổi tiền thật
              </strong>
              , tuân thủ tinh thần ngoại lệ học tập/nghiên cứu phi thương mại
              theo <strong className="text-white">Điều 25 Luật Sở hữu trí tuệ</strong>{" "}
              (sửa đổi 2022) và nguyên tắc không kinh doanh trò chơi điện tử
              theo <strong className="text-white">Nghị định 147/2024/NĐ-CP</strong>.
            </p>
          </div>

          <div className="shrink-0">
            <Link
              href="/phap-ly"
              onClick={playClick}
              onMouseEnter={playHover}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-sm font-bold text-emerald-200 no-underline transition-colors hover:bg-emerald-500/25"
            >
              <span>Đọc chi tiết pháp lý</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
