import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Bug } from "lucide-react";
import { BugReport } from "@/components/bug/bug-report";
import { HuntersBoard } from "@/components/bug/hunters-board";
import { JsonLd } from "@/components/seo/json-ld";
import {
  PAGE_METADATA,
  SITE_URL,
  absoluteUrl,
  buildPageMetadata,
} from "@/data/seo";

export const metadata: Metadata = buildPageMetadata(PAGE_METADATA.bugReport);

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
      name: PAGE_METADATA.bugReport.title,
      item: absoluteUrl(PAGE_METADATA.bugReport.path),
    },
  ],
};

export default function BugReportPage() {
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
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
          <Bug className="h-3.5 w-3.5" />
          Cùng sửa game
        </span>
        <h1 className="mt-2 mb-2 text-3xl font-extrabold text-white sm:text-4xl">
          Báo Lỗi Game Bang Bang
        </h1>
        <p className="m-0 text-base text-slate-300">
          Gửi ảnh và mô tả lỗi bạn gặp. Lỗi được duyệt nhận một giftcode riêng
          qua hòm thư trong game.
        </p>
      </div>

      <BugReport />

      <section aria-labelledby="vinh-danh" className="mt-12">
        <h2
          id="vinh-danh"
          className="mt-0 mb-2 text-2xl font-extrabold text-white"
        >
          Bảng Vinh Danh
        </h2>
        <p className="mt-0 mb-4 text-sm text-slate-300">
          Những người chơi giúp game tốt hơn, xếp theo số lỗi được duyệt.
        </p>
        <HuntersBoard />
      </section>
    </main>
  );
}
