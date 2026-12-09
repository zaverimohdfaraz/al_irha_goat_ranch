"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, ClientApiError } from "./client-api";
import { useToast } from "./Toast";
import { useConfirm } from "./Confirm";
import { PageTitle } from "./AdminShell";
import { DropZone, Thumb, UploadProgress, useUploader, type MediaItem } from "./media";
import { Segmented, Spinner } from "./fields";
import { IconClose, IconSearch, IconTrash } from "../Icons";
import { formatBytes } from "@/lib/storage/limits";

export function MediaLibrary() {
  const toast = useToast();
  const confirm = useConfirm();
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [folders, setFolders] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [type, setType] = useState<"all" | "image" | "video">("all");
  const [folder, setFolder] = useState("");
  const [q, setQ] = useState("");
  const [uploadFolder, setUploadFolder] = useState("Goats");
  const [active, setActive] = useState<MediaItem | null>(null);
  const [usage, setUsage] = useState<string[] | null>(null);
  const [draft, setDraft] = useState({ alt: "", folder: "", fileName: "" });
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<{ items: MediaItem[]; folders: string[] }>("/api/admin/media")
      .then((d) => {
        setItems(d.items);
        setFolders(d.folders);
      })
      .catch((e: ClientApiError) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const { jobs, upload } = useUploader(useCallback((m: MediaItem) => setItems((l) => [m, ...(l ?? [])]), []));

  const open = async (m: MediaItem) => {
    setActive(m);
    setDraft({ alt: m.alt ?? "", folder: m.folder ?? "General", fileName: m.fileName ?? "" });
    setUsage(null);
    try {
      const d = await api<{ usage: string[] }>(`/api/admin/media/${m._id}`);
      setUsage(d.usage);
    } catch {
      setUsage([]);
    }
  };

  const saveDetails = async () => {
    if (!active) return;
    setBusy(true);
    try {
      const { item } = await api<{ item: MediaItem }>(`/api/admin/media/${active._id}`, { method: "PATCH", json: draft });
      setItems((l) => l?.map((x) => (x._id === item._id ? item : x)) ?? null);
      setActive(item);
      if (item.folder && !folders.includes(item.folder)) setFolders((f) => [...f, item.folder!].sort());
      toast("success", "File details saved");
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!active) return;
    const used = usage?.length ? (
      <>
        This file is used in <strong>{usage.join(", ")}</strong>. It will be removed from those places too.
      </>
    ) : (
      "This file is not used anywhere on the site."
    );
    const ok = await confirm({
      title: `Delete ${active.fileName || "this file"}?`,
      message: (
        <>
          {used}
          <br />
          <br />
          The file is permanently deleted from storage and the database.
        </>
      ),
      confirmLabel: "Delete file",
      danger: true,
    });
    if (!ok) return;
    setBusy(true);
    try {
      await api(`/api/admin/media/${active._id}`, { method: "DELETE" });
      setItems((l) => l?.filter((x) => x._id !== active._id) ?? null);
      setActive(null);
      toast("success", "File deleted");
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const shown = useMemo(
    () =>
      (items ?? []).filter(
        (m) =>
          (type === "all" || m.resourceType === type) &&
          (!folder || m.folder === folder) &&
          (!q || `${m.fileName} ${m.alt}`.toLowerCase().includes(q.toLowerCase()))
      ),
    [items, type, folder, q]
  );

  return (
    <>
      <PageTitle title="Media library" description="Every photo and video on the site. Uploads are stored on Cloudinary and recorded in the database; deleting here removes them from both." />

      <div className="card mb-6 space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="upload-folder" className="text-sm font-semibold">Upload to folder</label>
          <input id="upload-folder" list="folders" value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)} className="input !w-48" maxLength={60} />
          <datalist id="folders">
            {["Goats", "Farm", "Videos", "Brand", ...folders].filter((v, i, a) => a.indexOf(v) === i).map((f) => <option key={f} value={f} />)}
          </datalist>
        </div>
        <DropZone onFiles={(f) => upload(f, uploadFolder || "General")} />
        <UploadProgress jobs={jobs} />
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Segmented label="" value={type} onChange={setType} options={[{ value: "all", label: "All" }, { value: "image", label: "Photos" }, { value: "video", label: "Videos" }]} />
        <select aria-label="Folder" value={folder} onChange={(e) => setFolder(e.target.value)} className="input !w-auto">
          <option value="">All folders</option>
          {folders.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <label className="relative flex-1">
          <span className="sr-only">Search files</span>
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search file name or description" className="input pl-9" />
        </label>
      </div>

      {error && <p className="rounded-md bg-red-50 p-4 text-sold">{error}</p>}
      {!items && !error && <p className="flex items-center gap-2 py-10 text-muted"><Spinner /> Loading…</p>}
      {items && shown.length === 0 && <p className="card px-6 py-14 text-center text-muted">{items.length ? "No files match." : "No files yet — upload your first photo above."}</p>}
      {shown.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {shown.map((m) => (
            <li key={m._id}>
              <button type="button" onClick={() => open(m)} className="group block w-full overflow-hidden rounded-md border border-line bg-white text-left hover:border-navy">
                <Thumb m={m} className="aspect-square w-full" />
                <span className="block truncate px-2 py-1.5 text-[11px] text-muted">{m.fileName}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {active && (
        <div className="fixed inset-0 z-[70] flex justify-end bg-ink/40" onClick={() => setActive(null)}>
          <aside role="dialog" aria-modal="true" aria-label="File details" className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-bold">File details</h2>
              <button type="button" onClick={() => setActive(null)} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-sand"><IconClose /></button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <div className="overflow-hidden rounded-md bg-ink">
                {active.resourceType === "video" ? (
                  <video src={active.url} controls playsInline className="max-h-72 w-full" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={active.url} alt={active.alt || ""} className="max-h-72 w-full object-contain" />
                )}
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-muted">Type</dt><dd className="font-semibold capitalize">{active.resourceType} {active.format && `(${active.format})`}</dd></div>
                <div><dt className="text-muted">Size</dt><dd className="font-semibold">{formatBytes(active.size ?? 0)}</dd></div>
                <div><dt className="text-muted">Dimensions</dt><dd className="font-semibold">{active.width && active.height ? `${active.width} × ${active.height}` : "—"}</dd></div>
                <div><dt className="text-muted">Uploaded</dt><dd className="font-semibold">{active.createdAt ? new Date(active.createdAt).toLocaleDateString("en-IN") : "—"}</dd></div>
              </dl>
              <div>
                <label htmlFor="m-name" className="field-label">File name</label>
                <input id="m-name" value={draft.fileName} onChange={(e) => setDraft({ ...draft, fileName: e.target.value })} className="input" maxLength={200} />
              </div>
              <div>
                <label htmlFor="m-alt" className="field-label">Description (alt text)</label>
                <textarea id="m-alt" rows={2} value={draft.alt} onChange={(e) => setDraft({ ...draft, alt: e.target.value })} className="input" maxLength={200} placeholder="e.g. White Saanen buck with a red collar" />
                <p className="field-hint">Describes the photo for screen readers and Google Images.</p>
              </div>
              <div>
                <label htmlFor="m-folder" className="field-label">Folder</label>
                <input id="m-folder" list="folders" value={draft.folder} onChange={(e) => setDraft({ ...draft, folder: e.target.value })} className="input" maxLength={60} />
              </div>
              <div className="rounded-md bg-sand/60 p-3 text-sm">
                <p className="font-semibold">Used in</p>
                <p className="mt-1 text-muted">{usage === null ? "Checking…" : usage.length ? usage.join(", ") : "Not used anywhere yet"}</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line p-4">
              <button type="button" onClick={remove} disabled={busy} className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-sold hover:bg-red-50">
                <IconTrash /> Delete
              </button>
              <button type="button" onClick={saveDetails} disabled={busy} className="btn-ink">
                {busy && <Spinner />} Save details
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
