import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/env";

export const SITE_URL = getSiteUrl();
// Spelled with a space: that is what players type into Google.
export const SITE_NAME = "Bang Bang Flash";
export const SITE_LOCALE = "vi_VN";
export const SITE_LAST_MODIFIED = "2026-12-26";

export const DEFAULT_TITLE =
  "Bang Bang Flash – Game Bắn Tank Bang Bang Online Miễn Phí";
export const DEFAULT_DESCRIPTION = 
  "Chơi game Bang Bang (BangBang) bắn tank ngay trên trình duyệt máy tính và điện thoại: đấu PvP, săn Boss, 95 xe tăng. Miễn phí, không nạp thẻ, dự án học tập.";

export const OG_IMAGE_PATH = "/images/og-image.jpg";
export const OG_IMAGE_ALT =
  "Bang Bang Flash — Game bắn xe tăng Bang Bang chơi trên web và điện thoại";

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
    title: "Hướng dẫn chơi Bang Bang cho tân thủ",
    description:
      "Hướng dẫn chơi game bắn tank Bang Bang Flash cho người mới: cách điều khiển trên PC và điện thoại, các chế độ PvP/PvE và mẹo chiến thắng.",
  },
  leaderboard: {
    path: "/bang-xep-hang",
    title: "Bảng xếp hạng RANK Bang Bang",
    description:
      "Top 100 người chơi Xếp Hạng Bang Bang Flash mùa này: huy chương từ Đồng tới Chỉ Huy, điểm rank và chiến tăng chính, cập nhật liên tục từ máy chủ game.",
  },
  bugReport: {
    path: "/bao-loi",
    title: "Báo lỗi game Bang Bang, nhận quà",
    description:
      "Gặp lỗi khi chơi Bang Bang Flash? Gửi ảnh và mô tả lỗi bằng tài khoản game, lỗi được duyệt nhận quà qua hòm thư và lên bảng vinh danh.",
  },
  checkin: {
    path: "/diem-danh",
    title: "Điểm danh nhận lượt Vòng quay may mắn Bang Bang",
    description:
      "Điểm danh mỗi ngày bằng tài khoản game Bang Bang Flash, nhận lượt quay Vòng quay may mắn: Xu, Bạc, Trứng Lăng Kính, Golden Dog gửi về hòm thư.",
  },
  installPwa: {
    path: "/cai-dat-pwa",
    title: "Cài game Bang Bang trên điện thoại",
    description:
      "Hướng dẫn từng bước cài game Bang Bang Flash lên màn hình chính iPhone và Android bằng Chrome để chơi toàn màn hình mượt mà.",
  },
  android: {
    path: "/choi-tren-android",
    title: "Chơi Bang Bang trên Android",
    description:
      "Cách chơi Bang Bang Flash trên điện thoại Android: nhắn admin qua Facebook để nhận link tải game, cài đặt và đăng nhập bằng tài khoản game.",
  },
  legal: {
    path: "/phap-ly",
    title: "Thông tin pháp lý & Mục đích học tập",
    description:
      "Tuyên bố pháp lý của dự án Bang Bang Flash: dự án học tập phi thương mại, hoàn toàn miễn phí, không thu phí hay nạp tiền.",
  },
  login: {
    path: "/dang-nhap",
    title: "Đăng nhập tài khoản Bang Bang Flash",
    description:
      "Đăng nhập bằng tài khoản game Bang Bang Flash để điểm danh nhận lượt quay thưởng, báo lỗi nhận quà và đánh giá có huy chương Rank.",
  },
  register: {
    path: "/dang-ky",
    title: "Đăng ký tài khoản Bang Bang Flash",
    description:
      "Tạo tài khoản game Bang Bang Flash miễn phí ngay trên web, sau đó vào game tạo nhân vật để chiến đấu và nhận quà điểm danh.",
  },
} as const;
