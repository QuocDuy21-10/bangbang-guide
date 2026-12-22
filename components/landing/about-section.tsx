import Link from "next/link";
import { GAME_DISPLAY_HOST } from "@/data/game-content";

export function AboutSection() {
  return (
    <section id="gioi-thieu" className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h2 className="mt-0 mb-4 text-2xl font-extrabold text-white sm:text-3xl">
        Bang Bang Flash — Game Bắn Tank Online Chơi Ngay Trên Web
      </h2>
      <div className="space-y-3 text-sm leading-relaxed text-slate-300 sm:text-base">
        <p className="m-0">
          <strong className="text-white">Bang Bang Flash</strong> (viết liền là
          BangBang Flash) là game bắn xe tăng online dành cho những ai nhớ tựa
          game Bang Bang tuổi thơ. Bạn chơi trực tiếp trên trình duyệt tại {GAME_DISPLAY_HOST},
          trên cả máy tính lẫn điện thoại, không cần tải file cài đặt.
        </p>
        <p className="m-0">
          Game có đội hình xe tăng đa dạng, mỗi xe một bộ kỹ năng riêng, cùng
          đấu trường PvP và Boss PvE. Người mới nên đọc{" "}
          <Link href="/huong-dan-choi" className="font-semibold text-cyan underline">
            hướng dẫn chơi game Bang Bang
          </Link>
          , sau đó{" "}
          <Link href="/cai-dat-pwa" className="font-semibold text-cyan underline">
            cài game lên màn hình chính điện thoại
          </Link>{" "}
          để chơi toàn màn hình. Dự án phi thương mại, xem thêm{" "}
          <Link href="/phap-ly" className="font-semibold text-cyan underline">
            thông tin pháp lý
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
