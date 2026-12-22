import { FAQ_ITEMS } from "@/data/faq";

export function FaqSection() {
  return (
    <section id="faq" className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h2 className="mt-0 mb-6 text-2xl font-extrabold text-white sm:text-3xl">
        Câu Hỏi Thường Gặp Về Bang Bang Flash
      </h2>
      <div className="space-y-3">
        {FAQ_ITEMS.map((item) => (
          <details
            key={item.question}
            className="group rounded-2xl border border-line bg-card p-5"
          >
            <summary className="cursor-pointer text-base font-bold text-white">
              {item.question}
            </summary>
            <p className="mt-3 mb-0 text-sm leading-relaxed text-slate-300">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
