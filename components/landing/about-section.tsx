import Link from "next/link";
import { ArrowRight, BookOpen, ShieldCheck, Smartphone } from "lucide-react";
import { GAME_DISPLAY_HOST } from "@/data/game-content";

const QUICK_LINKS = [
  {
    href: "/huong-dan-choi",
    icon: BookOpen,
    iconBg: "bg-cyan/15 text-cyan border-cyan/25",
    title: "Hướng dẫn chơi cho người mới",
    desc: "Làm chủ phím điều khiển, bộ kỹ năng và mẹo leo hạng.",
  },
  {
    href: "/cai-dat-pwa",
    icon: Smartphone,
    iconBg: "bg-amber-400/15 text-amber-300 border-amber-400/25",
    title: "Cài PWA toàn màn hình",
    desc: "Thêm biểu tượng game lên iPhone & Android như app gốc.",
  },
  {
    href: "/phap-ly",
    icon: ShieldCheck,
    iconBg: "bg-emerald-400/15 text-emerald-300 border-emerald-400/25",
    title: "Dự án phi thương mại 100%",
    desc: "Miễn phí hoàn toàn, không nạp thẻ, phục vụ học tập.",
  },
];

export function AboutSection() {
  return (
    <section id="gioi-thieu" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="section-divider mb-14" aria-hidden="true" />

      <div className="grid gap-8 rounded-3xl border border-line bg-gradient-to-br from-card via-card to-surface/90 p-6 shadow-xl shadow-black/15 sm:p-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="m-0 text-xs font-bold tracking-widest text-cyan uppercase">
            Về dự án Bang Bang Flash
          </p>
          <h2 className="mt-1.5 mb-4 text-2xl leading-snug font-extrabold text-white sm:text-3xl">
            Bang Bang Flash — Game Bắn Tank Online Chơi Ngay Trên Web
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            <p className="m-0">
              <strong className="text-white">Bang Bang Flash</strong> (viết liền
              là BangBang Flash) là game bắn xe tăng online dành cho những ai
              nhớ tựa game Bang Bang tuổi thơ. Bạn chơi trực tiếp trên trình
              duyệt tại {GAME_DISPLAY_HOST}, trên cả máy tính lẫn điện thoại,
              không cần tải file cài đặt.
            </p>
            <p className="m-0">
              Game có đội hình xe tăng đa dạng, mỗi xe một bộ kỹ năng riêng,
              cùng đấu trường PvP và Boss PvE. Người mới nên đọc{" "}
              <Link
                href="/huong-dan-choi"
                className="font-semibold text-cyan underline decoration-cyan/40 underline-offset-4 hover:decoration-cyan"
              >
                hướng dẫn chơi game Bang Bang
              </Link>
              , sau đó{" "}
              <Link
                href="/cai-dat-pwa"
                className="font-semibold text-cyan underline decoration-cyan/40 underline-offset-4 hover:decoration-cyan"
              >
                cài game lên màn hình chính điện thoại
              </Link>{" "}
              để chơi toàn màn hình. Dự án phi thương mại, xem thêm{" "}
              <Link
                href="/phap-ly"
                className="font-semibold text-cyan underline decoration-cyan/40 underline-offset-4 hover:decoration-cyan"
              >
                thông tin pháp lý
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="grid gap-3 lg:col-span-5">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-3.5 rounded-2xl border border-line/80 bg-bg/60 p-4 no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan/40 hover:bg-card-hover/70"
              >
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${item.iconBg}`}
                >
                  <Icon aria-hidden className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-white group-hover:text-cyan">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted">
                    {item.desc}
                  </span>
                </div>
                <ArrowRight
                  aria-hidden
                  className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-cyan"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
