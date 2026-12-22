import { ChevronDown, HelpCircle } from "lucide-react";
import { FAQ_ITEMS } from "@/data/faq";

export function FaqSection() {
  return (
    <section id="faq" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="section-divider mb-14" aria-hidden="true" />

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:sticky lg:top-24 lg:col-span-4">
          <p className="m-0 inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-cyan uppercase">
            <HelpCircle aria-hidden className="h-3.5 w-3.5" />
            Giải đáp nhanh
          </p>
          <h2 className="mt-1.5 mb-3 text-2xl leading-snug font-extrabold text-white sm:text-3xl">
            Câu Hỏi Thường Gặp Về Bang Bang Flash
          </h2>
          <p className="m-0 text-sm leading-relaxed text-muted">
            Những thắc mắc phổ biến nhất về cách chơi, thiết bị hỗ trợ và tài
            khoản trong game.
          </p>
        </div>

        <div className="space-y-3 lg:col-span-8">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="faq-item group rounded-2xl border border-line bg-gradient-to-b from-card to-surface/90 transition-all duration-200 hover:border-slate-500 open:border-cyan/40 open:shadow-lg open:shadow-cyan/5"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-4 p-5 text-base font-bold text-white select-none">
                <span>{item.question}</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-line bg-bg/60 text-muted transition-all duration-200 group-hover:border-cyan/40 group-hover:text-cyan group-open:rotate-180 group-open:border-cyan/40 group-open:bg-cyan/10 group-open:text-cyan">
                  <ChevronDown aria-hidden className="h-4 w-4" />
                </span>
              </summary>
              <div className="border-t border-line/60 px-5 pt-3.5 pb-5">
                <p className="m-0 text-sm leading-relaxed text-slate-300">
                  {item.answer}
                </p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
