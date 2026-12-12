import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cài Bang Bang trên iPhone",
  description:
    "Hướng dẫn cài game Bang Bang về màn hình chính iPhone để chơi toàn màn hình.",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi">
      <body className="m-0 antialiased">{children}</body>
    </html>
  );
}
