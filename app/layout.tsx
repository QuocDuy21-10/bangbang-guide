import type { Metadata, Viewport } from "next";
import { SoundProvider } from "@/components/sound-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BangBang Flash — Game Bắn Tăng Huyền Thoại Trên Web",
    template: "%s | BangBang Flash",
  },
  description:
    "Trải nghiệm lại huyền thoại bắn xe tăng BangBang ngay trên trình duyệt và điện thoại (PWA) tại bangbangflash.io.vn. Miễn phí 100%, không nạp thẻ, phục vụ mục đích học tập.",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi">
      <body className="m-0 flex min-h-screen flex-col bg-bg text-text antialiased">
        <SoundProvider>
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </SoundProvider>
      </body>
    </html>
  );
}
