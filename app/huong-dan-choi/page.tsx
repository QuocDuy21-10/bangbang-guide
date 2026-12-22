import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Gamepad2,
  Keyboard,
  Smartphone,
  Sparkles,
  Target,
} from "lucide-react";
import {
  ACTIVITIES,
  CONTROLS_MOBILE,
  CONTROLS_PC,
  GAME_DISPLAY_HOST,
  GAME_URL,
} from "@/data/game-content";

import { JsonLd } from "@/components/seo/json-ld";
import {
  PAGE_METADATA,
  SITE_URL,
  absoluteUrl,
  buildPageMetadata,
} from "@/data/seo";

export const metadata: Metadata = buildPageMetadata(PAGE_METADATA.howToPlay);

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Trang chủ",
      item: SITE_URL,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: PAGE_METADATA.howToPlay.title,
      item: absoluteUrl(PAGE_METADATA.howToPlay.path),
    },
  ],
};

export default function HowToPlayPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 pt-8 pb-16 sm:px-6">
      <JsonLd data={breadcrumbJsonLd} />
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-cyan no-underline hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại trang chủ</span>
      </Link>

      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 text-xs font-bold text-cyan">
          <Sparkles className="h-3.5 w-3.5" />
          Tài liệu tân thủ
        </span>
        <h1 className="mt-2 mb-2 text-3xl font-extrabold text-white sm:text-4xl">
          Hướng Dẫn Chơi Bang Bang Flash
        </h1>
        <p className="m-0 text-base text-slate-300">
          Dù bạn là cựu binh từng gắn bó với Bang Bang hay người chơi mới, chỉ
          cần vài phút làm quen dưới đây là có thể làm chủ mọi chiến trường.
        </p>
      </div>

      {/* 3 Steps */}
      <section className="mb-10 grid gap-4 sm:grid-cols-3">
        {[
          {
            step: "01",
            title: "Truy cập Web Game",
            desc: `Mở trình duyệt và vào ${GAME_DISPLAY_HOST}. Đăng ký tài khoản miễn phí trong 10 giây.`,
          },
          {
            step: "02",
            title: "Chọn Chiến Tăng",
            desc: "Chọn chiếc Tank hợp phong cách của bạn (Sát thương, Đỡ đòn hay Khống chế).",
          },
          {
            step: "03",
            title: "Vào Trận & Tỏa Sáng",
            desc: "Tham gia đấu trường PvP hoặc lập đội săn Boss PvE để kiếm vàng nâng cấp xe.",
          },
        ].map((item) => (
          <div
            key={item.step}
            className="rounded-2xl border border-line bg-card p-5"
          >
            <span className="text-xs font-black tracking-widest text-cyan">
              BƯỚC {item.step}
            </span>
            <h2 className="mt-1 mb-1.5 text-lg font-bold text-white">
              {item.title}
            </h2>
            <p className="m-0 text-sm text-muted">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* Controls */}
      <section className="mb-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-line bg-card p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <Keyboard className="h-5 w-5 text-cyan" />
            <h2 className="m-0 text-lg font-bold text-white">
              Điều khiển trên Máy tính (PC)
            </h2>
          </div>
          <ul className="m-0 list-none space-y-2.5 p-0">
            {CONTROLS_PC.map((c) => (
              <li
                key={c.keys}
                className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface/70 px-3 py-2 text-sm"
              >
                <kbd className="rounded-md border border-slate-600 bg-slate-800 px-2 py-0.5 text-xs font-bold text-cyan">
                  {c.keys}
                </kbd>
                <span className="text-right text-slate-200">{c.action}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-line bg-card p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <Smartphone className="h-5 w-5 text-accent" />
            <h2 className="m-0 text-lg font-bold text-white">
              Điều khiển trên Điện thoại
            </h2>
          </div>
          <ul className="m-0 list-none space-y-2.5 p-0">
            {CONTROLS_MOBILE.map((c) => (
              <li
                key={c.keys}
                className="flex flex-col gap-1 rounded-xl border border-line bg-surface/70 px-3 py-2 text-sm"
              >
                <span className="font-bold text-amber-300">{c.keys}</span>
                <span className="text-slate-200">{c.action}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/cai-dat-pwa"
            className="mt-4 inline-block text-xs font-bold text-cyan underline"
          >
            Xem cách cài game ra màn hình chính (PWA) →
          </Link>
        </div>
      </section>

      {/* Modes */}
      <section className="mb-10">
        <h2 className="mt-0 mb-4 text-xl font-extrabold text-white">
          Các Chế Độ &amp; Hoạt Động Chính
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {ACTIVITIES.map((act) => (
            <div
              key={act.id}
              className="rounded-2xl border border-line bg-surface/70 p-5"
            >
              <span className="inline-block rounded-full border border-cyan/30 bg-cyan/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan">
                {act.tag}
              </span>
              <h3 className="mt-2 mb-1 text-base font-bold text-white">
                {act.title}
              </h3>
              <p className="m-0 text-sm text-muted">{act.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pro tips */}
      <section className="mb-10 rounded-3xl border border-amber-400/25 bg-amber-500/5 p-6">
        <div className="mb-3 flex items-center gap-2 text-amber-300">
          <Target className="h-5 w-5" />
          <h2 className="m-0 text-lg font-extrabold">Mẹo hay cho Tân thủ</h2>
        </div>
        <ul className="m-0 space-y-2 pl-5 text-sm leading-relaxed text-slate-300">
          <li>
            <strong className="text-white">Tận dụng địa hình &amp; bụi cỏ:</strong>{" "}
            Đứng trong bụi giúp ẩn tầm nhìn để phục kích hoặc hồi chiêu an toàn.
          </li>
          <li>
            <strong className="text-white">Đừng đi lẻ khi gặp đội hình mạnh:</strong>{" "}
            Đi cùng đồng đội Đỡ đòn (như Panda) để được che chắn khi tung chiêu.
          </li>
          <li>
            <strong className="text-white">Làm nhiệm vụ ngày &amp; Phó bản:</strong>{" "}
            Đây là nguồn kiếm vàng và nguyên liệu cường hóa pháo đài, thiết giáp
            nhanh nhất mà không tốn bất kỳ chi phí nào.
          </li>
        </ul>
      </section>

      <div className="text-center">
        <a
          href={GAME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-orange-500 px-7 py-3.5 text-base font-extrabold text-white no-underline shadow-lg shadow-accent/25 transition-transform hover:scale-[1.03]"
        >
          <Gamepad2 className="h-5 w-5" />
          <span>Vào game ngay tại {GAME_DISPLAY_HOST}</span>
        </a>
      </div>
    </main>
  );
}
