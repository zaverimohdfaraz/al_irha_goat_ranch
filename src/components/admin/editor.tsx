"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, ClientApiError } from "./client-api";
import { useToast } from "./Toast";
import { useConfirm } from "./Confirm";
import { Segmented, Spinner, StatusBadge, TextField } from "./fields";
import { PageTitle } from "./AdminShell";
import { IconPlus, IconSearch, IconTrash } from "../Icons";
import type { ResourceKey } from "@/lib/schemas";

type AnyObj = Record<string, unknown>;

/**
 * Loads an item (or starts blank), tracks edits, saves to /api/admin/<resource>.
 * `toPayload` converts populated media/breed objects back into ids.
 */
export function useEditor<T extends AnyObj>(resource: ResourceKey, id: string | null, blank: T, toPayload: (v: T) => AnyObj) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [value, setValue] = useState<T>(blank);
  const [saved, setSaved] = useState<string>(JSON.stringify(blank));
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;
    api<{ item: T }>(`/api/admin/${resource}/${id}`)
      .then(({ item }) => {
        const merged = { ...blank, ...item };
        setValue(merged);
        setSaved(JSON.stringify(merged));
      })
      .catch((e: ClientApiError) => setLoadError(e.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource, id]);

  const dirty = JSON.stringify(value) !== saved;
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = useCallback(<K extends keyof T>(key: K, v: T[K]) => setValue((s) => ({ ...s, [key]: v })), []);

  const save = async (override?: Partial<T>) => {
    const next = { ...value, ...override };
    setSaving(true);
    setFieldErrors({});
    try {
      const payload = toPayload(next);
      const res = id
        ? await api<{ item: T }>(`/api/admin/${resource}/${id}`, { method: "PUT", json: payload })
        : await api<{ item: T & { _id: string } }>(`/api/admin/${resource}`, { method: "POST", json: payload });
      const merged = { ...next, ...(res.item.slug !== undefined ? { slug: res.item.slug } : {}) } as T;
      setValue(merged);
      setSaved(JSON.stringify(merged));
      toast("success", next.status === "draft" ? "Saved as draft" : "Saved and published");
      if (!id) router.replace(`/admin/${resource}/${(res.item as unknown as { _id: string })._id}`);
      else router.refresh();
    } catch (e) {
      const err = e as ClientApiError;
      if (err.fields) setFieldErrors(err.fields);
      toast("error", err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (name: string) => {
    if (!id) return;
    const ok = await confirm({ title: `Move ${name} to Trash?`, message: "It disappears from the website straight away. You can restore it from Trash later.", confirmLabel: "Move to Trash", danger: true });
    if (!ok) return;
    try {
      await api(`/api/admin/${resource}/${id}`, { method: "DELETE" });
      setSaved(JSON.stringify(value)); // allow navigation
      toast("success", `${name} moved to Trash`);
      router.replace(`/admin/${resource}`);
    } catch (e) {
      toast("error", (e as Error).message);
    }
  };

  return { value, set, setValue, loading, loadError, saving, save, remove, dirty, fieldErrors };
}

/** Two-column editor: form on the left, publish panel on the right (sticky save bar on phones). */
export function EditorLayout({
  title,
  back,
  editor,
  name,
  children,
  side,
  isNew,
  viewHref,
}: {
  title: string;
  back: { href: string; label: string };
  editor: { value: AnyObj; set: (k: never, v: never) => void; saving: boolean; save: (o?: AnyObj) => void; remove: (n: string) => void; dirty: boolean; loading: boolean; loadError: string };
  name: string;
  children: React.ReactNode;
  side?: React.ReactNode;
  isNew: boolean;
  viewHref?: string;
}) {
  const { value, saving, save, remove, dirty, loading, loadError } = editor;
  const set = editor.set as unknown as (k: string, v: unknown) => void;

  if (loading)
    return (
      <p className="flex items-center gap-2 py-20 text-muted">
        <Spinner /> Loading…
      </p>
    );
  if (loadError)
    return (
      <div className="py-16">
        <p className="text-sold">{loadError}</p>
        <Link href={back.href} className="mt-4 inline-block font-semibold text-navy">← {back.label}</Link>
      </div>
    );

  const status = (value.status as string) ?? "published";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="pb-24 lg:pb-0"
    >
      <PageTitle title={title} back={back} actions={dirty ? <span className="self-center text-xs font-semibold text-reserved">Unsaved changes</span> : null} />
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-6">{children}</div>
        <aside className="space-y-6">
          <div className="card space-y-5 p-5 lg:sticky lg:top-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold">Publishing</h2>
              <StatusBadge status={status} />
            </div>
            <Segmented
              label="Visibility"
              value={status as "published" | "draft"}
              onChange={(v) => set("status", v)}
              options={[
                { value: "published", label: "Published" },
                { value: "draft", label: "Draft" },
              ]}
            />
            <p className="-mt-3 text-xs text-muted">Drafts are hidden from visitors.</p>
            <TextField label="Display order" type="number" value={(value.displayOrder as number) ?? 0} onChange={(v) => set("displayOrder", Number(v) || 0)} hint="Lower numbers show first." />
            <button type="submit" disabled={saving} className="btn-ink hidden w-full lg:flex">
              {saving ? <Spinner /> : null} {isNew ? "Create" : "Save changes"}
            </button>
            {viewHref && !isNew && status === "published" && (
              <a href={viewHref} target="_blank" rel="noopener" className="hidden text-center text-sm font-semibold text-navy hover:underline lg:block">
                View on website ↗
              </a>
            )}
            {!isNew && (
              <button type="button" onClick={() => remove(name)} className="flex w-full items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold text-sold hover:bg-red-50">
                <IconTrash /> Move to Trash
              </button>
            )}
          </div>
          {side}
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white px-4 py-3 lg:hidden">
        <span className="flex-1 text-xs text-muted">{dirty ? "Unsaved changes" : "All changes saved"}</span>
        <button type="submit" disabled={saving} className="btn-ink">
          {saving ? <Spinner /> : null} {isNew ? "Create" : "Save"}
        </button>
      </div>
    </form>
  );
}

// ---------------- list ----------------
export type Row = { thumb?: React.ReactNode; title: string; subtitle?: string; badges?: React.ReactNode };

export function ResourceList<T extends AnyObj & { _id: string; status?: string }>({
  resource,
  title,
  description,
  newLabel,
  row,
  empty,
  extraActions,
}: {
  resource: ResourceKey;
  title: string;
  description?: string;
  newLabel: string;
  row: (item: T) => Row;
  empty: string;
  extraActions?: (item: T, reload: () => void) => React.ReactNode;
}) {
  const toast = useToast();
  const confirm = useConfirm();
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft" | "trash">("all");
  const trash = status === "trash";
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    setItems(null);
    api<{ items: T[] }>(`/api/admin/${resource}${trash ? "?trash=1" : ""}`)
      .then((d) => setItems(d.items))
      .catch((e: ClientApiError) => setError(e.message));
  }, [resource, trash]);
  useEffect(load, [load]);

  const shown = useMemo(() => {
    if (!items) return [];
    return items.filter((it) => {
      if (status !== "all" && status !== "trash" && it.status !== status) return false;
      if (!q) return true;
      return JSON.stringify(row(it)).toLowerCase().includes(q.toLowerCase());
    });
  }, [items, q, status, row]);

  const toggle = async (it: T) => {
    setBusy(it._id);
    const next = it.status === "published" ? "draft" : "published";
    try {
      await api(`/api/admin/${resource}/${it._id}`, { method: "PATCH", json: { status: next } });
      setItems((list) => list?.map((x) => (x._id === it._id ? { ...x, status: next } : x)) ?? null);
      toast("success", next === "published" ? "Published" : "Moved to drafts");
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async (it: T) => {
    const name = row(it).title;
    const ok = trash
      ? await confirm({ title: `Delete ${name} forever?`, message: "This permanently removes it from the database. It cannot be undone.", confirmLabel: "Delete forever", danger: true })
      : await confirm({ title: `Move ${name} to Trash?`, message: "It disappears from the website straight away. You can restore it from Trash.", confirmLabel: "Move to Trash", danger: true });
    if (!ok) return;
    setBusy(it._id);
    try {
      await api(`/api/admin/${resource}/${it._id}${trash ? "?permanent=1" : ""}`, { method: "DELETE" });
      setItems((list) => list?.filter((x) => x._id !== it._id) ?? null);
      toast("success", trash ? `${name} permanently deleted` : `${name} moved to Trash`);
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const restore = async (it: T) => {
    setBusy(it._id);
    try {
      await api(`/api/admin/${resource}/${it._id}`, { method: "PATCH", json: { restore: true } });
      setItems((list) => list?.filter((x) => x._id !== it._id) ?? null);
      toast("success", `${row(it).title} restored`);
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <PageTitle
        title={title}
        description={description}
        actions={
          <Link href={`/admin/${resource}/new`} className="btn-ink">
            <IconPlus /> {newLabel}
          </Link>
        }
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search</span>
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="input pl-9" />
        </label>
        <Segmented label="" value={status} onChange={setStatus} options={[{ value: "all", label: "All" }, { value: "published", label: "Published" }, { value: "draft", label: "Drafts" }, { value: "trash", label: "Trash" }]} />
      </div>

      {error && <p className="rounded-md bg-red-50 p-4 text-sold">{error}</p>}
      {!items && !error && (
        <p className="flex items-center gap-2 py-10 text-muted">
          <Spinner /> Loading…
        </p>
      )}
      {items && items.length === 0 && trash && <p className="card px-6 py-14 text-center text-muted">Trash is empty.</p>}
      {items && items.length === 0 && !trash && (
        <div className="card flex flex-col items-center px-6 py-14 text-center">
          <p className="font-semibold">{empty}</p>
          <Link href={`/admin/${resource}/new`} className="btn-ink mt-4">
            <IconPlus /> {newLabel}
          </Link>
        </div>
      )}
      {items && items.length > 0 && shown.length === 0 && <p className="py-10 text-center text-muted">Nothing matches your search.</p>}
      {shown.length > 0 && (
        <ul className="card divide-y divide-line overflow-hidden">
          {shown.map((it) => {
            const r = row(it);
            return (
              <li key={it._id} className={`flex items-center gap-3 p-3 sm:gap-4 sm:p-4 ${busy === it._id ? "opacity-50" : ""}`}>
                <Link href={`/admin/${resource}/${it._id}`} className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
                  {r.thumb !== undefined && <span className="size-14 shrink-0 overflow-hidden rounded-md bg-sand sm:size-16">{r.thumb}</span>}
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{r.title}</span>
                    {r.subtitle && <span className="mt-0.5 block truncate text-sm text-muted">{r.subtitle}</span>}
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      {it.status && <StatusBadge status={it.status} />}
                      {r.badges}
                    </span>
                  </span>
                </Link>
                <div className="flex shrink-0 items-center gap-1">
                  {trash && (
                    <button type="button" disabled={busy === it._id} onClick={() => restore(it)} className="rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold hover:bg-sand">
                      Restore
                    </button>
                  )}
                  {!trash && extraActions?.(it, load)}
                  {!trash && it.status && (
                    <button type="button" disabled={busy === it._id} onClick={() => toggle(it)} className="hidden rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold hover:bg-sand sm:block">
                      {it.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                  )}
                  <button type="button" disabled={busy === it._id} onClick={() => remove(it)} aria-label={trash ? `Delete ${r.title} forever` : `Move ${r.title} to Trash`} className="grid size-9 place-items-center rounded-md text-muted hover:bg-red-50 hover:text-sold">
                    <IconTrash />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
