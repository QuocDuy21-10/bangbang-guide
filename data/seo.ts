import type { Metadata } from "next";
import { getGameDisplayHost, getSiteUrl } from "@/lib/env";

export const SITE_URL = getSiteUrl();
export const SITE_NAME = "BangBang Flash";
export const SITE_LOCALE = "vi_VN";
export const SITE_LAST_MODIFIED = "2026-12-22";

export const DEFAULT_TITLE =
  "BangBang Flash (Bang Bang Flash) — Game Bắn Tăng Online Miễn Phí Trên Web";
export const DEFAULT_DESCRIPTION = `BangBang Flash (Bang Bang Flash) là game bắn tăng online: trải nghiệm lại huyền thoại BangBang ngay trên trình duyệt và điện thoại (PWA) tại ${getGameDisplayHost()}. Miễn phí 100%, không nạp thẻ, phục vụ mục đích học tập.`;

export const OG_IMAGE_PATH = "/images/og-image.jpg";
export const OG_IMAGE_ALT =
  "BangBang Flash — Hướng dẫn chơi game bắn xe tăng huyền thoại trên Web & PWA";

export const OG_IMAGE = {
  url: OG_IMAGE_PATH,
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: OG_IMAGE_ALT,
};

export function absoluteUrl(path: string): string {
  if (!path || path === "/") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildPageMetadata(opts: {
  path: string;
  title: string;
  description: string;
  useAbsoluteTitle?: boolean;
}): Metadata {
  const fullTitle = opts.useAbsoluteTitle
    ? opts.title
    : `${opts.title} | ${SITE_NAME}`;
  const canonicalUrl = absoluteUrl(opts.path);

  return {
    ...(opts.useAbsoluteTitle ? {} : { title: opts.title }),
    description: opts.description,
    alternates: {
      canonical: opts.path,
    },
    openGraph: {
      type: "website",
      locale: SITE_LOCALE,
      siteName: SITE_NAME,
      title: fullTitle,
      description: opts.description,
      url: canonicalUrl,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: opts.description,
      images: [OG_IMAGE],
    },
  };
}

export const PAGE_METADATA = {
  home: {
    path: "/",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  howToPlay: {
    path: "/huong-dan-choi",
    title: "Hướng dẫn chơi cho tân thủ",
    description:
      "Tài liệu hướng dẫn tân thủ chơi BangBang Flash: cách điều khiển trên PC và điện thoại, các chế độ chơi PvP/PvE và mẹo chiến thắng.",
  },
  leaderboard: {
    path: "/bang-xep-hang",
    title: "Bảng xếp hạng RANK",
    description:
      "Top 100 người chơi Xếp Hạng BangBang Flash mùa này: huy chương từ Đồng tới Chỉ Huy, điểm rank và chiến tăng chính, cập nhật liên tục từ máy chủ game.",
  },
  installPwa: {
    path: "/cai-dat-pwa",
    title: "Cài đặt PWA trên điện thoại",
    description:
      "Hướng dẫn từng bước cài đặt game BangBang Flash về màn hình chính iPhone (Safari) và Android (Chrome) để chơi toàn màn hình mượt mà.",
  },
  legal: {
    path: "/phap-ly",
    title: "Thông tin pháp lý & Mục đích học tập",
    description:
      "Tuyên bố pháp lý của dự án BangBang Flash: dự án học tập phi thương mại, hoàn toàn miễn phí, không thu phí hay nạp tiền.",
  },
} as const;
