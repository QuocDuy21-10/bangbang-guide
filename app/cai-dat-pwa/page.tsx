import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Smartphone, ExternalLink, ArrowLeft } from "lucide-react";
import { GAME_DISPLAY_HOST, GAME_URL } from "@/data/game-content";

import { JsonLd } from "@/components/seo/json-ld";
import {
  PAGE_METADATA,
  SITE_URL,
  absoluteUrl,
  buildPageMetadata,
} from "@/data/seo";

export const metadata: Metadata = buildPageMetadata(PAGE_METADATA.installPwa);

const pwaJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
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
          name: PAGE_METADATA.installPwa.title,
          item: absoluteUrl(PAGE_METADATA.installPwa.path),
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Không thấy nút menu hoặc Chia sẻ trên iPhone?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Trên Safari, nếu thanh địa chỉ bị ẩn, chạm vào mép dưới màn hình để nó hiện lại. Trên iOS cũ hơn, nút Chia sẻ nằm ngay trên thanh công cụ của Safari, bấm thẳng vào đó rồi làm tiếp từ bước 2.",
          },
        },
        {
          "@type": "Question",
          name: "Đang dùng Safari hoặc trình duyệt khác trên iPhone?",
          acceptedAnswer: {
            "@type": "Answer",
            text: `Safari cũng cài được: bấm nút menu ☰ ở bên trái thanh địa chỉ, chọn Chia sẻ rồi làm tiếp từ bước 2. Nếu dùng trình duyệt khác, bạn nên mở lại trang ${GAME_DISPLAY_HOST} bằng Chrome hoặc Safari.`,
          },
        },
        {
          "@type": "Question",
          name: "Làm sao để cập nhật bản game mới nhất?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Vuốt tắt hẳn ứng dụng Bang Bang (vuốt lên từ đáy màn hình rồi vuốt thẻ game đi), sau đó mở lại là game tự động tải phiên bản mới.",
          },
        },
        {
          "@type": "Question",
          name: "Muốn gỡ game khỏi màn hình chính?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Nhấn giữ biểu tượng Bang Bang trên màn hình chính rồi chọn Xóa. Tài khoản và dữ liệu nhân vật của bạn vẫn được giữ nguyên trên máy chủ.",
          },
        },
      ],
    },
  ],
};

function ShareIcon() {
  return (
    <svg
      className="inline-block h-[1.1em] w-[1.1em] align-[-0.15em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 15V3M8 7l4-4 4 4M5 11v9h14v-9" />
    </svg>
  );
}

function StepItem({
  id,
  step,
  children,
}: {
  id: string;
  step: number;
  children: React.ReactNode;
}) {
  return (
    <li
      id={id}
      className="mb-4 rounded-2xl border border-line bg-card p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-orange-500 text-sm font-extrabold text-white"
        >
          {step}
        </span>
        <div className="min-w-0 flex-1 space-y-2 text-slate-200">{children}</div>
      </div>
    </li>
  );
}

export default function InstallPwaPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6">
      <JsonLd data={pwaJsonLd} />
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-cyan no-underline hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại trang chủ</span>
      </Link>

      <header className="mb-4 flex items-center gap-4">
        <Image
          src="/icon-192.png"
          alt="Biểu tượng Bang Bang Flash"
          width={60}
          height={60}
          className="h-15 w-15 rounded-2xl border border-cyan/30"
          loading="eager"
        />
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/30 bg-cyan/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan">
            <Smartphone className="h-3 w-3" />
            PWA · Không cần App Store / CH Play
          </span>
          <h1 className="mt-1 mb-0 text-2xl leading-tight font-extrabold text-white sm:text-3xl">
            Cài Game Bang Bang Lên Màn Hình Chính
          </h1>
        </div>
      </header>

      <p className="mt-3 mb-6 text-sm leading-relaxed text-slate-300 sm:text-base">
        Thêm game vào màn hình chính điện thoại để mở nhanh như một ứng dụng
        thật, tự động ẩn thanh địa chỉ trình duyệt và chơi{" "}
        <strong className="text-white">toàn màn hình</strong>. Chỉ mất khoảng 1
        phút!
      </p>

      <a
        href={GAME_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mb-8 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-orange-500 px-5 py-3.5 text-center text-base font-extrabold text-white no-underline shadow-lg shadow-accent/25 transition-transform hover:scale-[1.01]"
      >
        <span>Mở game {GAME_DISPLAY_HOST} trong trình duyệt</span>
        <ExternalLink className="h-4 w-4" />
      </a>

      {/* iPhone Safari Section */}
      <section aria-labelledby="ios-title" className="mb-10">
        <h2
          id="ios-title"
          className="mt-0 mb-4 text-xl font-extrabold text-white"
        >
          1. Hướng dẫn cho iPhone / iPad (Dùng Chrome)
        </h2>

        <ol className="m-0 list-none p-0">
          <StepItem id="b1" step={1}>
            <p className="m-0">
              Mở trình duyệt <b className="text-white">Chrome</b>, truy cập{" "}
              <a
                href={GAME_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-cyan underline"
              >
                {GAME_DISPLAY_HOST}
              </a>{" "}
              rồi bấm nút{" "}
              <b className="whitespace-nowrap text-white">
                Chia sẻ <ShareIcon />
              </b>{" "}
              ở bên trái thanh địa chỉ.
            </p>
            <p className="m-0 text-sm text-muted">
              Dùng Safari? Bấm nút <b className="whitespace-nowrap">menu ☰</b> ở
              bên trái thanh địa chỉ, chọn <b>Chia sẻ</b> rồi làm tiếp từ bước 2.
            </p>
            <figure className="mt-3">
              <Image
                src="/img/step-1.webp"
                width={900}
                height={1092}
                sizes="(max-width: 768px) 100vw, 680px"
                alt="Nút Chia sẻ bên trái thanh địa chỉ Chrome trên iPhone"
                className="block h-auto w-full rounded-xl border border-line"
              />
            </figure>
          </StepItem>

          <StepItem id="b2" step={2}>
            <p className="m-0">
              Chọn{" "}
              <b className="whitespace-nowrap text-white">
                Thêm vào Màn hình chính
              </b>
              .
            </p>
            <p className="m-0 text-sm text-muted">
              Không thấy? Bấm <b>Xem thêm</b> ở hàng biểu tượng hoặc kéo danh
              sách xuống dưới.
            </p>
            <figure className="mt-3">
              <Image
                src="/img/step-2.webp"
                width={900}
                height={1588}
                sizes="(max-width: 768px) 100vw, 680px"
                alt="Mục Thêm vào Màn hình chính"
                className="block h-auto w-full rounded-xl border border-line"
              />
            </figure>
          </StepItem>

          <StepItem id="b3" step={3}>
            <p className="m-0">
              Giữ công tắc{" "}
              <b className="whitespace-nowrap text-white">
                Mở dưới dạng ứng dụng web
              </b>{" "}
              ở trạng thái bật, rồi bấm <b className="text-white">Thêm</b>.
            </p>
            <figure className="mt-3">
              <Image
                src="/img/step-3.webp"
                width={900}
                height={780}
                sizes="(max-width: 768px) 100vw, 680px"
                alt="Công tắc Mở dưới dạng ứng dụng web và nút Thêm"
                className="block h-auto w-full rounded-xl border border-line"
              />
            </figure>
          </StepItem>

          <StepItem id="b4" step={4}>
            <p className="m-0">
              Quay ra màn hình chính, mở biểu tượng{" "}
              <b className="text-white">Bang Bang</b>, xoay ngang điện thoại và
              chiến thôi!
            </p>
            <figure className="mt-3">
              <Image
                src="/img/step-4.webp"
                width={714}
                height={540}
                sizes="(max-width: 768px) 100vw, 680px"
                alt="Biểu tượng Bang Bang trên màn hình chính iPhone"
                className="block h-auto w-full rounded-xl border border-line"
              />
            </figure>
          </StepItem>
        </ol>
      </section>

      {/* Android Chrome Section */}
      <section
        aria-labelledby="android-title"
        className="mb-10 rounded-3xl border border-cyan/25 bg-card p-6"
      >
        <h2
          id="android-title"
          className="mt-0 mb-3 text-xl font-extrabold text-white"
        >
          2. Hướng dẫn nhanh cho Android (Dùng Chrome)
        </h2>
        <ol className="m-0 space-y-2.5 pl-5 text-sm leading-relaxed text-slate-300">
          <li>
            Mở trình duyệt <b className="text-white">Google Chrome</b> và vào{" "}
            <a
              href={GAME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan underline"
            >
              {GAME_DISPLAY_HOST}
            </a>
            .
          </li>
          <li>
            Bấm vào nút <b className="text-white">⋮ (ba chấm)</b> ở góc trên bên
            phải màn hình.
          </li>
          <li>
            Chọn <b className="text-white">Thêm vào màn hình chính</b> (hoặc{" "}
            <b className="text-white">Cài đặt ứng dụng</b>) và xác nhận{" "}
            <b className="text-white">Cài đặt</b>.
          </li>
          <li>
            Mở biểu tượng game ngoài màn hình chính để trải nghiệm toàn màn hình
            không vướng thanh địa chỉ.
          </li>
        </ol>
        <p className="mt-4 mb-0 text-sm text-slate-300">
          Muốn cài bản game cho Android?{" "}
          <Link href="/choi-tren-android" className="text-cyan underline">
            Nhắn admin để nhận link
          </Link>
          .
        </p>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title">
        <h2 id="faq-title" className="mt-0 mb-4 text-xl font-extrabold text-white">
          Câu Hỏi Thường Gặp
        </h2>

        <div className="space-y-3">
          <details className="rounded-2xl border border-line bg-card px-4 py-3.5">
            <summary className="cursor-pointer font-bold text-white">
              Không thấy nút menu hoặc Chia sẻ trên iPhone?
            </summary>
            <p className="mt-2 mb-0 text-sm text-slate-300">
              Trên Safari, nếu thanh địa chỉ bị ẩn, chạm vào mép dưới màn hình
              để nó hiện lại. Trên iOS cũ hơn, nút Chia sẻ <ShareIcon /> nằm
              ngay trên thanh công cụ của Safari, bấm thẳng vào đó rồi làm tiếp
              từ bước 2.
            </p>
          </details>

          <details className="rounded-2xl border border-line bg-card px-4 py-3.5">
            <summary className="cursor-pointer font-bold text-white">
              Đang dùng Safari hoặc trình duyệt khác trên iPhone?
            </summary>
            <p className="mt-2 mb-0 text-sm text-slate-300">
              <strong className="text-white">Safari</strong> cũng cài được: bấm
              nút menu ☰ ở bên trái thanh địa chỉ, chọn Chia sẻ rồi làm tiếp từ
              bước 2. Nếu dùng trình duyệt khác, bạn nên mở lại trang{" "}
              <strong className="text-white">{GAME_DISPLAY_HOST}</strong> bằng
              Chrome hoặc Safari.
            </p>
          </details>

          <details className="rounded-2xl border border-line bg-card px-4 py-3.5">
            <summary className="cursor-pointer font-bold text-white">
              Làm sao để cập nhật bản game mới nhất?
            </summary>
            <p className="mt-2 mb-0 text-sm text-slate-300">
              Vuốt tắt hẳn ứng dụng Bang Bang (vuốt lên từ đáy màn hình rồi vuốt
              thẻ game đi), sau đó mở lại là game tự động tải phiên bản mới.
            </p>
          </details>

          <details className="rounded-2xl border border-line bg-card px-4 py-3.5">
            <summary className="cursor-pointer font-bold text-white">
              Muốn gỡ game khỏi màn hình chính?
            </summary>
            <p className="mt-2 mb-0 text-sm text-slate-300">
              Nhấn giữ biểu tượng Bang Bang trên màn hình chính rồi chọn Xóa.
              Tài khoản và dữ liệu nhân vật của bạn vẫn được giữ nguyên trên máy
              chủ.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
