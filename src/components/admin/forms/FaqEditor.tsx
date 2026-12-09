"use client";

import { IconPlus, IconTrash } from "../../Icons";
import { Section } from "../fields";
import type { Faq } from "@/lib/types";

/** CMS-managed FAQs. Shown at the bottom of the page and published as FAQPage structured data. */
export function FaqEditor({ value, onChange }: { value: Faq[]; onChange: (v: Faq[]) => void }) {
  const set = (i: number, patch: Partial<Faq>) => onChange(value.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  return (
    <Section title="Frequently asked questions" description="Short, direct answers based on how the ranch really works. Links like [Contact](/contact) are allowed.">
      {value.map((f, i) => (
        <div key={i} className="space-y-2 rounded-md border border-line bg-sand/40 p-3">
          <div className="flex gap-2">
            <input aria-label={`Question ${i + 1}`} value={f.question} onChange={(e) => set(i, { question: e.target.value })} placeholder="Question" maxLength={200} className="input font-semibold" />
            <button type="button" aria-label="Remove question" onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid size-10 shrink-0 place-items-center rounded-md text-muted hover:bg-red-50 hover:text-sold">
              <IconTrash />
            </button>
          </div>
          <textarea aria-label={`Answer ${i + 1}`} value={f.answer} onChange={(e) => set(i, { answer: e.target.value })} placeholder="Answer" rows={3} maxLength={2000} className="input resize-y" />
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { question: "", answer: "" }])} disabled={value.length >= 20} className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-navy px-3 py-2 text-sm font-semibold text-navy hover:bg-navy-50 disabled:opacity-40">
        <IconPlus /> Add question
      </button>
    </Section>
  );
}
