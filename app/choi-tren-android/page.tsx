import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink, ShieldAlert, Smartphone } from "lucide-react";

import { JsonLd } from "@/components/seo/json-ld";
import { ADMIN_FACEBOOK_URL } from "@/data/game-content";
import {
  PAGE_METADATA,
  SITE_URL,
  absoluteUrl,
  buildPageMetadata,
} from "@/data/seo";

export const metadata: Metadata = buildPageMetadata(PAGE_METADATA.android);

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: PAGE_METADATA.android.title,
      item: absoluteUrl(PAGE_METADATA.android.path),
    },
  ],
};

const STEPS = [
  {
    title: "Nhắn admin qua Facebook",
    body: "Bấm nút bên trên để mở Facebook của admin, rồi chọn Nhắn tin.",
  },
  {
    title: "Xin link chơi trên Android",
    body: "Gửi tin nhắn: “Admin ơi, cho mình xin link chơi Bang Bang trên Android”.",
  },
  {
    title: "Tải file và cài game",
    body: "Mở link admin gửi để tải file APK. Nếu điện thoại chặn cài đặt, chọn Cài đặt trên thông báo, bật “Cho phép từ nguồn này” rồi mở lại file. Cài xong bạn có thể tắt quyền đó đi.",
  },
  {
    title: "Đăng nhập và chiến",
    body: "Mở game, đăng nhập bằng tài khoản Bang Bang Flash của bạn.",
  },
];

const BUTTON =
  "mb-8 flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-center text-base font-extrabold";

export default function AndroidPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6">
      <JsonLd data={breadcrumbJsonLd} />
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-cyan no-underline hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại trang chủ</span>
      </Link>

      <header className="mb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/30 bg-cyan/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan">
          <Smartphone className="h-3 w-3" />
          Dành cho điện thoại Android
        </span>
        <h1 className="mt-2 mb-0 text-2xl leading-tight font-extrabold text-white sm:text-3xl">
          Chơi Bang Bang Trên Android
        </h1>
      </header>

      <p className="mt-3 mb-6 text-sm leading-relaxed text-slate-300 sm:text-base">
        Link chơi game cho Android do admin gửi trực tiếp. Bạn chỉ cần nhắn
        admin qua Facebook để nhận link.
      </p>

      {ADMIN_FACEBOOK_URL ? (
        <a
          href={ADMIN_FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${BUTTON} bg-gradient-to-r from-accent to-orange-500 text-white no-underline shadow-lg shadow-accent/25 transition-transform hover:scale-[1.01]`}
        >
          <span>Nhắn admin qua Facebook</span>
          <ExternalLink className="h-4 w-4" />
        </a>
      ) : (
        <p className={`${BUTTON} mt-0 border border-line bg-card text-muted`}>
          Link Facebook của admin đang được cập nhật
        </p>
      )}

      <ol className="m-0 list-none p-0">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            className="mb-4 flex items-start gap-3 rounded-2xl border border-line bg-card p-4 sm:p-5"
          >
            <span
              aria-hidden="true"
              className="mt-0.5 inline-grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-orange-500 text-sm font-extrabold text-white"
            >
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="m-0 text-base font-extrabold text-white">
                {step.title}
              </h2>
              <p className="mt-1 mb-0 text-sm leading-relaxed text-slate-300">
                {step.body}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-6 mb-0 flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-card p-4 text-sm leading-relaxed text-slate-300">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-400" aria-hidden />
        <span>
          Chỉ tải game từ link do chính admin gửi. Admin không bao giờ cần mật
          khẩu của bạn, đừng gửi mật khẩu cho bất kỳ ai.
        </span>
      </p>
    </main>
  );
}
