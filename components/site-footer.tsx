import Link from "next/link";
import { GAME_DISPLAY_HOST, GAME_URL } from "@/data/game-content";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface/80 py-10 text-sm text-muted">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="m-0 text-base font-bold text-white">
              BangBang <span className="text-cyan">Flash</span>
            </p>
            <p className="mt-1 mb-0 max-w-md text-xs leading-relaxed text-muted">
              Dự án phi thương mại phục vụ mục đích học tập &amp; nghiên cứu lập
              trình game web. Hoàn toàn miễn phí — không thu phí, không nạp thẻ,
              không mua bán.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium">
            <Link href="/" className="text-slate-300 no-underline hover:text-cyan">
              Trang chủ
            </Link>
            <Link
              href="/huong-dan-choi"
              className="text-slate-300 no-underline hover:text-cyan"
            >
              Hướng dẫn chơi
            </Link>
            <Link
              href="/bang-xep-hang"
              className="text-slate-300 no-underline hover:text-cyan"
            >
              Bảng xếp hạng
            </Link>
            <Link
              href="/diem-danh"
              className="text-slate-300 no-underline hover:text-cyan"
            >
              Điểm danh
            </Link>
            <Link
              href="/bao-loi"
              className="text-slate-300 no-underline hover:text-cyan"
            >
              Báo lỗi
            </Link>
            <Link
              href="/cai-dat-pwa"
              className="text-slate-300 no-underline hover:text-cyan"
            >
              Cài trên điện thoại (PWA)
            </Link>
            <Link
              href="/choi-tren-android"
              className="text-slate-300 no-underline hover:text-cyan"
            >
              Chơi trên Android
            </Link>
            <Link
              href="/phap-ly"
              className="text-slate-300 no-underline hover:text-cyan"
            >
              Thông tin pháp lý
            </Link>
            <a
              href={GAME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-cyan no-underline hover:underline"
            >
              {GAME_DISPLAY_HOST}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
