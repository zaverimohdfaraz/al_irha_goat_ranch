"use client";

import { useMemo, useState } from "react";
import type { GoatDTO } from "@/lib/types";
import { GoatCard } from "./GoatCard";
import { IconSearch } from "../Icons";

type Sex = "any" | "male" | "female";
type Sale = "all" | "available" | "reserved" | "sold";

export function GoatBrowser({ goats, whatsapp, template }: { goats: GoatDTO[]; whatsapp: string; template: string }) {
  const [breed, setBreed] = useState("all");
  const [sex, setSex] = useState<Sex>("any");
  const [sale, setSale] = useState<Sale>("all");
  const [q, setQ] = useState("");

  const breeds = useMemo(() => {
    const m = new Map<string, string>();
    goats.forEach((g) => g.breed && m.set(g.breed.slug, g.breed.name));
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [goats]);

  const shown = goats.filter((g) => {
    if (breed !== "all" && g.breed?.slug !== breed) return false;
    if (sex !== "any" && g.sex !== sex) return false;
    if (sale !== "all" && g.saleStatus !== sale) return false;
    if (q) {
      const hay = [g.tag, g.name, g.notes, g.breed?.name, ...g.details.map((d) => `${d.label} ${d.value}`)].join(" ").toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  });
  const filtered = breed !== "all" || sex !== "any" || sale !== "all" || q;

  const Chips = <T extends string>({ value, set, options, label }: { value: T; set: (v: T) => void; options: [T, string][]; label: string }) => (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map(([v, l]) => (
        <button key={v} type="button" className="chip" aria-pressed={value === v} onClick={() => set(v)}>
          {l}
        </button>
      ))}
    </div>
  );

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
        {breeds.length > 0 && (
          <label className="relative self-start">
            <span className="sr-only">Breed</span>
            <select value={breed} onChange={(e) => setBreed(e.target.value)} className="input !w-auto min-w-44 appearance-none !rounded-sm border-ink/80 pr-9">
              <option value="all">All breeds</option>
              {breeds.map(([slug, name]) => (
                <option key={slug} value={slug}>{name}</option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs">▾</span>
          </label>
        )}
        <Chips label="Sex" value={sex} set={setSex} options={[["any", "Any sex"], ["male", "Male"], ["female", "Female"]]} />
        <Chips label="Availability" value={sale} set={setSale} options={[["all", "All"], ["available", "Available"], ["reserved", "Reserved"], ["sold", "Sold"]]} />
        <label className="relative md:ml-auto md:w-64">
          <span className="sr-only">Search goats</span>
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tag, name or notes" className="input !rounded-sm border-ink/80 pl-9" />
        </label>
      </div>

      <p className="mt-5 text-sm text-muted" aria-live="polite">
        Showing {shown.length} of {goats.length} {goats.length === 1 ? "goat" : "goats"}.
        {filtered && (
          <button type="button" className="ml-2 font-semibold text-navy underline underline-offset-4" onClick={() => { setBreed("all"); setSex("any"); setSale("all"); setQ(""); }}>
            Clear filters
          </button>
        )}
      </p>

      {shown.length ? (
        <div className="mt-5 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((g, i) => (
            <GoatCard key={g._id} goat={g} whatsapp={whatsapp} template={template} priority={i < 2} />
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-md border-2 border-dashed border-ink/25 px-6 py-14 text-center">
          <p className="font-display text-xl">No goats match</p>
          <p className="mt-2 text-muted">{goats.length ? "Try clearing a filter." : "New goats are added regularly — call or WhatsApp to ask what's coming."}</p>
        </div>
      )}
    </div>
  );
}
