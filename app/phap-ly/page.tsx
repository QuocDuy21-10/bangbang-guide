import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Scale, BookOpen, Ban } from "lucide-react";
import { GAME_DISPLAY_HOST, GAME_URL } from "@/data/game-content";

import { JsonLd } from "@/components/seo/json-ld";
import {
  PAGE_METADATA,
  SITE_URL,
  absoluteUrl,
  buildPageMetadata,
} from "@/data/seo";

export const metadata: Metadata = buildPageMetadata(PAGE_METADATA.legal);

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
      name: PAGE_METADATA.legal.title,
      item: absoluteUrl(PAGE_METADATA.legal.path),
    },
  ],
};

export default function LegalPage() {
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
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Minh bạch &amp; Phi thương mại
        </span>
        <h1 className="mt-2 mb-2 text-3xl font-extrabold text-white sm:text-4xl">
          Thông Tin Pháp Lý &amp; Mục Đích Dự Án
        </h1>
        <p className="m-0 text-base text-slate-300">
          Cam kết rõ ràng về mục tiêu học tập, nguyên tắc không thương mại hóa
          và sự tôn trọng đối với pháp luật Việt Nam cũng như quyền sở hữu trí
          tuệ.
        </p>
      </div>

      <div className="space-y-6">
        <section className="rounded-3xl border border-line bg-card p-6">
          <div className="mb-3 flex items-center gap-2.5 text-cyan">
            <BookOpen className="h-5 w-5" />
            <h2 className="m-0 text-xl font-bold text-white">
              1. Mục đích xây dựng: Học tập &amp; Nghiên cứu kỹ thuật
            </h2>
          </div>
          <p className="m-0 text-sm leading-relaxed text-slate-300">
            Trang web này và trò chơi tại{" "}
            <a
              href={GAME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-cyan underline"
            >
              {GAME_DISPLAY_HOST}
            </a>{" "}
            là một dự án cá nhân được thực hiện với mục đích{" "}
            <strong className="text-white">
              học tập, nghiên cứu công nghệ lập trình game và phát triển web
            </strong>{" "}
            (xây dựng server thời gian thực, đồng bộ trạng thái trận đấu, tối ưu
            trải nghiệm Web/PWA trên điện thoại), đồng thời tái hiện lại kỷ niệm
            tuổi thơ cùng cộng đồng yêu thích dòng game bắn xe tăng cổ điển.
          </p>
        </section>

        <section className="rounded-3xl border border-emerald-500/30 bg-emerald-950/20 p-6">
          <div className="mb-3 flex items-center gap-2.5 text-emerald-300">
            <Ban className="h-5 w-5" />
            <h2 className="m-0 text-xl font-bold text-white">
              2. Cam kết &ldquo;3 Không&rdquo; — Hoàn toàn miễn phí
            </h2>
          </div>
          <ul className="m-0 space-y-2.5 pl-5 text-sm leading-relaxed text-slate-200">
            <li>
              <strong className="text-white">Không thu phí người chơi:</strong>{" "}
              Mọi tính năng, xe tăng và chế độ chơi đều được mở để trải nghiệm
              miễn phí 100%.
            </li>
            <li>
              <strong className="text-white">
                Không tích hợp nạp tiền / thẻ cào / cổng thanh toán:
              </strong>{" "}
              Hệ thống hoàn toàn không có chức năng nạp tiền hay nhận quyên góp
              bắt buộc dưới mọi hình thức.
            </li>
            <li>
              <strong className="text-white">
                Không mua bán vật phẩm, tài khoản hay quy đổi tiền thật:
              </strong>{" "}
              Mọi tài nguyên trong game chỉ mang tính chất giải trí và thử
              nghiệm nội bộ, không có giá trị quy đổi thành tiền mặt hoặc tài sản
              ngoài đời thực.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl border border-line bg-card p-6">
          <div className="mb-3 flex items-center gap-2.5 text-amber-300">
            <Scale className="h-5 w-5" />
            <h2 className="m-0 text-xl font-bold text-white">
              3. Tham chiếu quy định pháp luật Việt Nam
            </h2>
          </div>
          <div className="space-y-3 text-sm leading-relaxed text-slate-300">
            <p className="m-0">
              Dự án được vận hành trên tinh thần tuân thủ và tôn trọng các quy
              định hiện hành:
            </p>
            <ul className="m-0 space-y-2 pl-5">
              <li>
                <strong className="text-white">
                  Luật Sở hữu trí tuệ (Điều 25, sửa đổi bổ sung năm 2022):
                </strong>{" "}
                Tham chiếu quy định về các trường hợp ngoại lệ không xâm phạm
                quyền tác giả khi sử dụng tác phẩm phục vụ mục đích tự nghiên
                cứu khoa học, học tập cá nhân và{" "}
                <strong className="text-white">không nhằm mục đích thương mại</strong>
                , không làm ảnh hưởng đến việc khai thác bình thường của chủ sở
                hữu quyền.
              </li>
              <li>
                <strong className="text-white">
                  Nghị định 147/2024/NĐ-CP về quản lý dịch vụ Internet và thông
                  tin trên mạng:
                </strong>{" "}
                Dự án không hoạt động kinh doanh trò chơi điện tử, không phát
                hành thương mại, không cho phép quy đổi vật phẩm ảo/điểm thưởng
                ra tiền mặt hay giao dịch mua bán giữa người chơi.
              </li>
            </ul>
          </div>
        </section>

        <section className="rounded-3xl border border-line bg-surface/70 p-6">
          <h2 className="mt-0 mb-2 text-lg font-bold text-white">
            4. Tôn trọng bản quyền &amp; Yêu cầu gỡ bỏ
          </h2>
          <p className="m-0 text-sm leading-relaxed text-slate-300">
            Chúng tôi luôn tôn trọng quyền sở hữu trí tuệ của các nhà phát triển
            và nhà phát hành gốc. Nếu bất kỳ cá nhân hoặc tổ chức nắm giữ bản
            quyền hợp pháp nào nhận thấy nội dung hoặc tài nguyên trên trang có
            yếu tố chưa phù hợp, vui lòng liên hệ với quản trị viên dự án — chúng
            tôi cam kết lắng nghe, chỉnh sửa hoặc gỡ bỏ ngay lập tức trên tinh
            thần thiện chí.
          </p>
        </section>
      </div>
    </main>
  );
}
