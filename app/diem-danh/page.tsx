import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarCheck } from "lucide-react";
import { CheckinEvent } from "@/components/checkin/checkin-event";
import { OddsTable } from "@/components/checkin/odds-table";
import { JsonLd } from "@/components/seo/json-ld";
import {
  PAGE_METADATA,
  SITE_URL,
  absoluteUrl,
  buildPageMetadata,
} from "@/data/seo";

export const metadata: Metadata = buildPageMetadata(PAGE_METADATA.checkin);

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
      name: PAGE_METADATA.checkin.title,
      item: absoluteUrl(PAGE_METADATA.checkin.path),
    },
  ],
};

export default function CheckinPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6">
      <JsonLd data={breadcrumbJsonLd} />
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-cyan no-underline hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại trang chủ</span>
      </Link>

      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-bold text-gold">
          <CalendarCheck className="h-3.5 w-3.5" />
          Sự kiện mỗi ngày
        </span>
        <h1 className="mt-2 mb-2 text-3xl font-extrabold text-white sm:text-4xl">
          Điểm Danh &amp; Vòng Quay May Mắn
        </h1>
        <p className="m-0 text-base text-slate-300">
          Mỗi ngày điểm danh nhận 2 lượt quay. Điểm danh liên tiếp 5, 15 và 30
          ngày được thêm 3, 7 và 15 lượt. Quà gửi về Hòm thư trong game Bang
          Bang Flash.
        </p>
      </div>

      <CheckinEvent>
        <OddsTable />
      </CheckinEvent>
    </main>
  );
}
