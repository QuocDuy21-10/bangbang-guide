import Image from "next/image";

const GAME_URL = "https://bangbangflash.duydq.cloud";

function ShareIcon() {
  return (
    <svg
      className="inline-block h-[1.1em] w-[1.1em] align-[-0.15em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 15V3M8 7l4-4 4 4M5 11v9h14v-9" />
    </svg>
  );
}

interface StepItemProps {
  id: string;
  step: number;
  children: React.ReactNode;
}

function StepItem({ id, step, children }: StepItemProps) {
  return (
    <li
      id={id}
      className="mb-3.5 rounded-[14px] border border-line bg-card p-4"
    >
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-[15px] font-bold text-white"
        >
          {step}
        </span>
        <div className="min-w-0 flex-1 space-y-2">{children}</div>
      </div>
    </li>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-[560px] px-4 pt-6 pb-12">
      <header className="mb-2 flex items-center gap-3.5">
        <Image
          src="/icon-192.png"
          alt="Biểu tượng Bang Bang"
          width={56}
          height={56}
          className="h-14 w-14 rounded-[13px]"
          priority
        />
        <h1 className="m-0 text-2xl leading-[1.25] font-bold">
          Cài Bang Bang trên iPhone
        </h1>
      </header>

      <p className="mt-3 mb-6 text-muted">
        Thêm game vào màn hình chính để chơi toàn màn hình và mở nhanh như một
        ứng dụng. Không cần App Store, mất khoảng 1 phút.
      </p>

      <a
        href={GAME_URL}
        className="mt-2 mb-6 block rounded-xl bg-accent p-3.5 text-center font-bold text-white no-underline transition-opacity hover:opacity-90"
      >
        Mở game trong Safari
      </a>

      <ol className="m-0 list-none p-0">
        <StepItem id="b1" step={1}>
          <p className="m-0">
            Mở <b>Safari</b>, vào{" "}
            <a href={GAME_URL} className="text-link underline">
              bangbangflash.duydq.cloud
            </a>{" "}
            rồi bấm nút <b className="whitespace-nowrap">menu ☰</b> ở bên trái
            thanh địa chỉ.
          </p>
          <p className="m-0 text-[15px] text-muted">
            Nên dùng Safari để chắc chắn có mục cài.
          </p>
          <figure className="mt-3">
            <Image
              src="/img/step-1.webp"
              width={900}
              height={926}
              alt="Nút menu bên trái thanh địa chỉ Safari"
              className="block h-auto w-full rounded-[10px] border border-line"
            />
          </figure>
        </StepItem>

        <StepItem id="b2" step={2}>
          <p className="m-0">
            Chọn{" "}
            <b className="whitespace-nowrap">
              Chia sẻ <ShareIcon />
            </b>
            .
          </p>
          <figure className="mt-3">
            <Image
              src="/img/step-2.webp"
              width={900}
              height={1248}
              alt="Mục Chia sẻ trong menu"
              className="block h-auto w-full rounded-[10px] border border-line"
            />
          </figure>
        </StepItem>

        <StepItem id="b3" step={3}>
          <p className="m-0">
            Chọn <b className="whitespace-nowrap">Thêm vào Màn hình chính</b>.
          </p>
          <p className="m-0 text-[15px] text-muted">
            Không thấy? Bấm <b>Xem thêm</b> ở hàng biểu tượng hoặc kéo danh sách
            xuống.
          </p>
          <figure className="mt-3">
            <Image
              src="/img/step-3.webp"
              width={900}
              height={1443}
              alt="Mục Thêm vào Màn hình chính"
              className="block h-auto w-full rounded-[10px] border border-line"
            />
          </figure>
        </StepItem>

        <StepItem id="b4" step={4}>
          <p className="m-0">
            Giữ công tắc{" "}
            <b className="whitespace-nowrap">Mở dưới dạng ứng dụng web</b> ở
            trạng thái bật, rồi bấm <b className="whitespace-nowrap">Thêm</b>.
          </p>
          <figure className="mt-3">
            <Image
              src="/img/step-4.webp"
              width={900}
              height={818}
              alt="Công tắc Mở dưới dạng ứng dụng web và nút Thêm"
              className="block h-auto w-full rounded-[10px] border border-line"
            />
          </figure>
        </StepItem>

        <StepItem id="b5" step={5}>
          <p className="m-0">
            Mở biểu tượng <b>Bang Bang</b> trên màn hình chính, xoay ngang máy
            và chơi.
          </p>
        </StepItem>
      </ol>

      <h2 className="mt-8 mb-3 text-xl font-bold">Câu hỏi thường gặp</h2>

      <div className="space-y-2.5">
        <details className="rounded-xl border border-line bg-card px-4 py-3">
          <summary className="cursor-pointer font-semibold">
            Không thấy nút menu hoặc Chia sẻ?
          </summary>
          <p className="mt-2 mb-0">
            Nếu thanh địa chỉ bị ẩn, chạm vào mép dưới màn hình để nó hiện lại.
            Trên iOS cũ hơn, nút Chia sẻ <ShareIcon /> nằm ngay trên thanh công
            cụ của Safari, bấm thẳng vào đó rồi làm tiếp từ bước 3.
          </p>
        </details>

        <details className="rounded-xl border border-line bg-card px-4 py-3">
          <summary className="cursor-pointer font-semibold">
            Đang dùng Chrome hoặc trình duyệt khác?
          </summary>
          <p className="mt-2 mb-0">
            Mở lại trang game bằng Safari rồi làm theo các bước trên.
          </p>
        </details>

        <details className="rounded-xl border border-line bg-card px-4 py-3">
          <summary className="cursor-pointer font-semibold">
            Làm sao có bản game mới nhất?
          </summary>
          <p className="mt-2 mb-0">
            Vuốt tắt hẳn ứng dụng Bang Bang (vuốt lên từ đáy màn hình rồi vuốt
            thẻ game đi), sau đó mở lại.
          </p>
        </details>

        <details className="rounded-xl border border-line bg-card px-4 py-3">
          <summary className="cursor-pointer font-semibold">
            Muốn gỡ game?
          </summary>
          <p className="mt-2 mb-0">
            Nhấn giữ biểu tượng Bang Bang, rồi chọn xoá. Tài khoản game vẫn còn
            nguyên.
          </p>
        </details>
      </div>

      <footer className="mt-8 text-center text-sm text-muted">
        Bang Bang ·{" "}
        <a href={GAME_URL} className="text-link underline">
          bangbangflash.duydq.cloud
        </a>
      </footer>
    </main>
  );
}
