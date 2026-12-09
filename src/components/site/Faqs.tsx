import type { Faq } from "@/lib/types";
import { renderMarkdown } from "@/lib/markdown";
import { JsonLd } from "./JsonLd";
import { faqJsonLd } from "@/lib/structured-data";

/** Visible FAQ list + matching FAQPage JSON-LD (same text, as search engines require). */
export function Faqs({ faqs, title = "Frequently asked questions" }: { faqs: Faq[]; title?: string }) {
  const items = faqs.filter((f) => f.question && f.answer);
  if (!items.length) return null;
  const ld = faqJsonLd(items);
  return (
    <section className="section pb-14 sm:pb-16" aria-labelledby="faq-title">
      <h2 id="faq-title" className="font-display text-2xl sm:text-3xl">{title}</h2>
      <div className="mt-6 divide-y divide-dashed divide-ink/25 border-y border-dashed border-ink/25">
        {items.map((f) => (
          <details key={f.question} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-semibold marker:hidden">
              <h3>{f.question}</h3>
              <span className="font-type text-xl text-navy transition group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <div className="prose-farm mt-3 !text-[16px]" dangerouslySetInnerHTML={{ __html: renderMarkdown(f.answer) }} />
          </details>
        ))}
      </div>
      {ld && <JsonLd data={ld} />}
    </section>
  );
}
