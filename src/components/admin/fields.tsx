"use client";

import { useId, useState } from "react";
import { renderMarkdown } from "@/lib/markdown";
import { IconChevron, IconPlus, IconTrash } from "../Icons";
import type { Pair } from "@/lib/types";

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: React.ReactNode; error?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="field-label">{label}</label>
      {children}
      {error ? <p className="mt-1 text-xs font-medium text-sold">{error}</p> : hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}

type Base = { label: string; hint?: React.ReactNode; error?: string };

export function TextField({ label, hint, error, value, onChange, placeholder, type = "text", maxLength, prefix }: Base & { value: string | number | null; onChange: (v: string) => void; placeholder?: string; type?: string; maxLength?: number; prefix?: string }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">{prefix}</span>}
        <input id={id} type={type} value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} className={`input ${prefix ? "pl-7" : ""} ${error ? "!border-sold" : ""}`} inputMode={type === "number" ? "decimal" : undefined} />
      </div>
    </Field>
  );
}

export function TextArea({ label, hint, error, value, onChange, rows = 3, placeholder, maxLength }: Base & { value: string; onChange: (v: string) => void; rows?: number; placeholder?: string; maxLength?: number }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <textarea id={id} rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} className={`input resize-y leading-relaxed ${error ? "!border-sold" : ""}`} />
      {maxLength && <p className="mt-1 text-right text-[11px] text-muted">{(value ?? "").length}/{maxLength}</p>}
    </Field>
  );
}

export function SelectField<T extends string>({ label, hint, error, value, onChange, options }: Base & { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className="input">
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </Field>
  );
}

export function Segmented<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <div role="radiogroup" aria-label={label} className="inline-flex max-w-full flex-wrap rounded-md border border-line bg-white p-0.5">
        {options.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)} className={`rounded px-3.5 py-1.5 text-sm font-semibold transition ${value === o.value ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-[14px] font-semibold">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-muted">{hint}</span>}
      </label>
      <button id={id} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-navy" : "bg-line"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}

/** Rows of label/value pairs. Used for goat details ("+ Add detail"), breed traits and highlights. */
export function PairsEditor({ label, hint, value, onChange, suggestions = [], addLabel = "Add detail", labelPlaceholder = "Label", valuePlaceholder = "Value", max = 30 }: { label: string; hint?: string; value: Pair[]; onChange: (v: Pair[]) => void; suggestions?: string[]; addLabel?: string; labelPlaceholder?: string; valuePlaceholder?: string; max?: number }) {
  const [focusLast, setFocusLast] = useState(false);
  const used = new Set(value.map((p) => p.label.trim().toLowerCase()));
  const unused = suggestions.filter((s) => !used.has(s.toLowerCase()));
  const add = (l = "") => {
    if (value.length >= max) return;
    onChange([...value, { label: l, value: "" }]);
    setFocusLast(true);
  };
  const set = (i: number, patch: Partial<Pair>) => onChange(value.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div>
      <span className="field-label">{label}</span>
      {hint && <p className="-mt-1 mb-2 text-xs text-muted">{hint}</p>}
      {value.length > 0 && (
        <ul className="space-y-2">
          {value.map((p, i) => (
            <li key={i} className="flex items-center gap-2">
              <div className="flex flex-col">
                <button type="button" aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0} className="text-muted hover:text-ink disabled:opacity-25"><IconChevron dir="up" className="size-3.5" /></button>
                <button type="button" aria-label="Move down" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="text-muted hover:text-ink disabled:opacity-25"><IconChevron dir="down" className="size-3.5" /></button>
              </div>
              <input
                aria-label={`${labelPlaceholder} ${i + 1}`}
                value={p.label}
                onChange={(e) => set(i, { label: e.target.value })}
                placeholder={labelPlaceholder}
                className="input !w-[38%]"
                maxLength={60}
                autoFocus={focusLast && i === value.length - 1 && !p.label}
              />
              <input
                aria-label={`${valuePlaceholder} ${i + 1}`}
                value={p.value}
                onChange={(e) => set(i, { value: e.target.value })}
                placeholder={valuePlaceholder}
                className="input flex-1"
                maxLength={300}
                autoFocus={focusLast && i === value.length - 1 && !!p.label}
              />
              <button type="button" aria-label={`Remove ${p.label || "row"}`} onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid size-9 shrink-0 place-items-center rounded-md text-muted hover:bg-red-50 hover:text-sold">
                <IconTrash />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={`flex flex-wrap items-center gap-2 ${value.length ? "mt-3" : ""}`}>
        <button type="button" onClick={() => add()} disabled={value.length >= max} className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-navy px-3 py-2 text-sm font-semibold text-navy hover:bg-navy-50 disabled:opacity-40">
          <IconPlus /> {addLabel}
        </button>
        {unused.slice(0, 8).map((s) => (
          <button key={s} type="button" onClick={() => add(s)} className="rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-muted hover:border-navy hover:text-navy">
            + {s}
          </button>
        ))}
      </div>
    </div>
  );
}

export function StringList({ label, hint, value, onChange, placeholder, addLabel = "Add", max = 30 }: { label: string; hint?: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string; addLabel?: string; max?: number }) {
  return (
    <div>
      <span className="field-label">{label}</span>
      {hint && <p className="-mt-1 mb-2 text-xs text-muted">{hint}</p>}
      <ul className="space-y-2">
        {value.map((v, i) => (
          <li key={i} className="flex gap-2">
            <input aria-label={`${label} ${i + 1}`} value={v} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} placeholder={placeholder} className="input" />
            <button type="button" aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid size-9 shrink-0 place-items-center rounded-md text-muted hover:bg-red-50 hover:text-sold">
              <IconTrash />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChange([...value, ""])} disabled={value.length >= max} className={`${value.length ? "mt-3" : ""} inline-flex items-center gap-1.5 rounded-md border border-dashed border-navy px-3 py-2 text-sm font-semibold text-navy hover:bg-navy-50 disabled:opacity-40`}>
        <IconPlus /> {addLabel}
      </button>
    </div>
  );
}

/** Markdown editor with a tiny toolbar and live preview. */
export function MarkdownField({ label, hint, value, onChange, rows = 12 }: { label: string; hint?: string; value: string; onChange: (v: string) => void; rows?: number }) {
  const id = useId();
  const [preview, setPreview] = useState(false);
  const wrap = (before: string, after = before, placeholder = "text") => {
    const el = document.getElementById(id) as HTMLTextAreaElement | null;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const sel = value.slice(s, e) || placeholder;
    onChange(value.slice(0, s) + before + sel + after + value.slice(e));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  };
  const line = (prefix: string) => {
    const el = document.getElementById(id) as HTMLTextAreaElement | null;
    if (!el) return;
    const s = el.selectionStart;
    const start = value.lastIndexOf("\n", s - 1) + 1;
    onChange(value.slice(0, start) + prefix + value.slice(start));
    requestAnimationFrame(() => el.focus());
  };
  const tools: [string, string, () => void][] = [
    ["B", "Bold", () => wrap("**")],
    ["I", "Italic", () => wrap("*")],
    ["H", "Heading", () => line("## ")],
    ["•", "Bullet list", () => line("- ")],
    ["1.", "Numbered list", () => line("1. ")],
    ["🔗", "Link", () => wrap("[", "](https://)", "link text")],
  ];
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-end justify-between gap-2">
        <label htmlFor={id} className="field-label !mb-0">{label}</label>
        <div className="flex flex-wrap items-center gap-1">
          {!preview && tools.map(([t, title, fn]) => (
            <button key={title} type="button" title={title} aria-label={title} onClick={fn} className="grid h-7 min-w-7 place-items-center rounded border border-line bg-white px-1.5 text-xs font-bold hover:bg-sand">{t}</button>
          ))}
          <button type="button" onClick={() => setPreview((p) => !p)} className="ml-1 rounded border border-line bg-white px-2 py-1 text-xs font-semibold hover:bg-sand">{preview ? "Edit" : "Preview"}</button>
        </div>
      </div>
      {preview ? (
        <div className="prose-farm min-h-40 rounded-md border border-line bg-white p-4 !text-[15px]" dangerouslySetInnerHTML={{ __html: renderMarkdown(value) || "<p><em>Nothing to preview yet.</em></p>" }} />
      ) : (
        <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className="input resize-y font-mono !text-[14px] leading-relaxed" />
      )}
      <p className="field-hint">{hint ?? "Use ## for headings, - for bullet points, **bold** and *italic*. Leave a blank line between paragraphs."}</p>
    </div>
  );
}

export function Section({ title, description, children, aside }: { title: string; description?: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[15px] font-bold">{title}</h2>
          {description && <p className="mt-0.5 text-[13px] text-muted">{description}</p>}
        </div>
        {aside}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} aria-hidden />;
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    published: "bg-green-50 text-ok ring-green-200",
    draft: "bg-amber-50 text-reserved ring-amber-200",
    available: "bg-navy-50 text-navy ring-navy/20",
    reserved: "bg-amber-50 text-reserved ring-amber-200",
    sold: "bg-red-50 text-sold ring-red-200",
  };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ring-1 ${map[status] ?? "bg-sand text-muted ring-line"}`}>{status}</span>;
}
