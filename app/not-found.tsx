import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, Compass, Smartphone } from "lucide-react";

export const metadata: Metadata = {
  title: "Không tìm thấy trang (404)",
  description: "Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.",
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan/30 bg-cyan/10 text-cyan">
        <Compass className="h-8 w-8" />
      </div>

      <p className="m-0 text-xs font-bold tracking-widest text-accent uppercase">
        Lỗi 404
      </p>
      <h1 className="mt-2 mb-3 text-3xl font-extrabold text-white sm:text-4xl">
        Không tìm thấy trang này
      </h1>
      <p className="mt-0 mb-8 text-sm leading-relaxed text-slate-300 sm:text-base">
        Đường dẫn bạn mở có thể đã bị thay đổi hoặc không còn tồn tại. Bạn có
        thể quay về trang chủ hoặc mở nhanh các mục hướng dẫn bên dưới.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-orange-500 px-5 py-3 text-sm font-bold text-white no-underline shadow-lg shadow-accent/25 transition-transform hover:scale-[1.03]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Về trang chủ</span>
        </Link>
        <Link
          href="/huong-dan-choi"
          className="inline-flex items-center gap-2 rounded-2xl border border-line bg-card px-4 py-3 text-sm font-semibold text-slate-100 no-underline transition-colors hover:border-cyan/50 hover:bg-card-hover"
        >
          <BookOpen className="h-4 w-4 text-cyan" />
          <span>Hướng dẫn chơi</span>
        </Link>
        <Link
          href="/cai-dat-pwa"
          className="inline-flex items-center gap-2 rounded-2xl border border-line bg-card px-4 py-3 text-sm font-semibold text-slate-100 no-underline transition-colors hover:border-cyan/50 hover:bg-card-hover"
        >
          <Smartphone className="h-4 w-4 text-cyan" />
          <span>Cài đặt PWA</span>
        </Link>
      </div>
    </main>
  );
}
