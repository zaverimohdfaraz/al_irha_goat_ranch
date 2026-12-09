"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ClientApiError } from "./client-api";
import { useToast } from "./Toast";
import { Spinner } from "./fields";
import { IconChevron, IconClose, IconPlay, IconPlus, IconTrash, IconUpload } from "../Icons";
import { kindFromFile, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, formatBytes } from "@/lib/storage/limits";
import { videoPoster } from "@/lib/format";
import type { MediaDTO } from "@/lib/types";

export type MediaItem = MediaDTO & { size?: number; folder?: string; createdAt?: string; mimeType?: string; format?: string };

// ---------- upload ----------
function xhrUpload(url: string, form: FormData, onProgress: (p: number) => void) {
  return new Promise<Record<string, unknown>>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let body: Record<string, unknown> = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300) resolve(body);
      else reject(new Error((body.error as { message?: string })?.message || `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Upload failed — check your connection."));
    xhr.send(form);
  });
}

export async function uploadFile(file: File, folder: string, onProgress: (p: number) => void): Promise<MediaItem> {
  const kind = kindFromFile(file);
  if (!kind) throw new Error(`${file.name}: only JPG, PNG, WEBP, AVIF, GIF images and MP4, MOV, WEBM videos are allowed.`);
  const max = kind === "video" ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > max) throw new Error(`${file.name} is ${formatBytes(file.size)}. Maximum ${kind} size is ${formatBytes(max)}.`);
  const sig = await api<{ uploadUrl: string; fields: Record<string, string> }>("/api/admin/media/sign", { method: "POST", json: { resourceType: kind } });
  const form = new FormData();
  Object.entries(sig.fields).forEach(([k, v]) => form.append(k, v));
  form.append("file", file);
  const result = await xhrUpload(sig.uploadUrl, form, onProgress);
  const { item } = await api<{ item: MediaItem }>("/api/admin/media", { method: "POST", json: { upload: result, fileName: file.name, mimeType: file.type, folder } });
  return item;
}

type Job = { id: string; name: string; progress: number; error?: string };

export function useUploader(onDone: (m: MediaItem) => void) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const toast = useToast();
  const upload = useCallback(
    async (files: FileList | File[], folder = "General") => {
      const list = Array.from(files);
      for (const file of list) {
        const id = `${file.name}-${Date.now()}-${Math.random()}`;
        setJobs((j) => [...j, { id, name: file.name, progress: 0 }]);
        try {
          const item = await uploadFile(file, folder, (p) => setJobs((j) => j.map((x) => (x.id === id ? { ...x, progress: p } : x))));
          onDone(item);
          setJobs((j) => j.filter((x) => x.id !== id));
        } catch (e) {
          const msg = e instanceof Error ? e.message : "Upload failed";
          toast("error", msg);
          setJobs((j) => j.filter((x) => x.id !== id));
        }
      }
      if (list.length) toast("success", list.length === 1 ? "Upload finished" : `${list.length} uploads finished`);
    },
    [onDone, toast]
  );
  return { jobs, upload };
}

export function UploadProgress({ jobs }: { jobs: Job[] }) {
  if (!jobs.length) return null;
  return (
    <ul className="space-y-2">
      {jobs.map((j) => (
        <li key={j.id} className="rounded-md border border-line bg-white p-3 text-sm">
          <div className="flex justify-between gap-3">
            <span className="truncate">{j.name}</span>
            <span className="font-semibold">{j.progress}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand">
            <div className="h-full bg-navy transition-all" style={{ width: `${j.progress}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DropZone({ onFiles, accept, compact }: { onFiles: (f: FileList) => void; accept?: "image" | "video"; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const acceptAttr = accept === "image" ? "image/*" : accept === "video" ? "video/*" : "image/*,video/*";
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
      }}
      className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed text-center transition ${over ? "border-navy bg-navy-50" : "border-line bg-white"} ${compact ? "p-4" : "p-8"}`}
    >
      <IconUpload className="size-6 text-navy" />
      <p className="mt-2 text-sm font-semibold">Drag files here or</p>
      <button type="button" onClick={() => input.current?.click()} className="btn-navy mt-2 !py-2">
        Choose files
      </button>
      <p className="mt-2 text-xs text-muted">Images up to {formatBytes(MAX_IMAGE_BYTES)} · videos up to {formatBytes(MAX_VIDEO_BYTES)}</p>
      <input
        ref={input}
        type="file"
        multiple
        accept={acceptAttr}
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export function Thumb({ m, className = "" }: { m: MediaDTO; className?: string }) {
  return m.resourceType === "video" ? (
    <span className={`relative block bg-ink ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={videoPoster(m.url)} alt="" className="size-full object-cover opacity-90" onError={(e) => (e.currentTarget.style.display = "none")} />
      <span className="absolute inset-0 grid place-items-center text-white">
        <IconPlay className="size-6 drop-shadow" />
      </span>
    </span>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={m.url} alt={m.alt || ""} className={`object-cover ${className}`} loading="lazy" />
  );
}

// ---------- picker ----------
export function MediaPicker({ open, onClose, onSelect, multiple, accept }: { open: boolean; onClose: () => void; onSelect: (items: MediaItem[]) => void; multiple?: boolean; accept?: "image" | "video" }) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<MediaItem[]>([]);
  const { jobs, upload } = useUploader(
    useCallback(
      (m: MediaItem) => {
        setItems((list) => [m, ...(list ?? [])]);
        setSelected((s) => (multiple ? [...s, m] : [m]));
      },
      [multiple]
    )
  );

  useEffect(() => {
    if (!open) return;
    setSelected([]);
    setError("");
    api<{ items: MediaItem[] }>(`/api/admin/media${accept ? `?type=${accept}` : ""}`)
      .then((d) => setItems(d.items))
      .catch((e: ClientApiError) => setError(e.message));
  }, [open, accept]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const toggle = (m: MediaItem) =>
    setSelected((s) => (s.some((x) => x._id === m._id) ? s.filter((x) => x._id !== m._id) : multiple ? [...s, m] : [m]));

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/50 sm:items-center sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Choose media" className="flex max-h-[92svh] w-full max-w-4xl flex-col rounded-t-2xl bg-sand shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line bg-white px-5 py-4 sm:rounded-t-2xl">
          <h2 className="text-lg font-bold">{multiple ? "Choose files" : `Choose ${accept ?? "a file"}`}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-sand">
            <IconClose />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <DropZone compact accept={accept} onFiles={(f) => upload(f, accept === "video" ? "Videos" : "General")} />
          <UploadProgress jobs={jobs} />
          {error && <p className="rounded-md bg-red-50 p-3 text-sm text-sold">{error}</p>}
          {!items && !error && (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Spinner /> Loading library…
            </p>
          )}
          {items && items.length === 0 && <p className="text-sm text-muted">Your media library is empty. Upload a file above.</p>}
          {items && items.length > 0 && (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {items.map((m) => {
                const i = selected.findIndex((x) => x._id === m._id);
                return (
                  <li key={m._id}>
                    <button type="button" onClick={() => toggle(m)} aria-pressed={i >= 0} className={`relative block aspect-square w-full overflow-hidden rounded-md ring-offset-2 ring-offset-sand ${i >= 0 ? "ring-3 ring-navy" : "hover:opacity-90"}`}>
                      <Thumb m={m} className="size-full" />
                      {i >= 0 && <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-navy text-xs font-bold text-white">{multiple ? i + 1 : "✓"}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line bg-white px-5 py-4 sm:rounded-b-2xl">
          <p className="text-sm text-muted">{selected.length ? `${selected.length} selected` : "Nothing selected"}</p>
          <div className="flex gap-2">
            <button type="button" className="btn border border-line bg-white" onClick={onClose}>Cancel</button>
            <button type="button" className="btn-ink" disabled={!selected.length || jobs.length > 0} onClick={() => { onSelect(selected); onClose(); }}>
              Use {selected.length > 1 ? `${selected.length} files` : "file"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MediaField({ label, hint, value, onChange, accept = "image" }: { label: string; hint?: string; value: MediaItem | null; onChange: (m: MediaItem | null) => void; accept?: "image" | "video" }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <span className="field-label">{label}</span>
      {value ? (
        <div className="flex items-center gap-3 rounded-md border border-line bg-white p-2.5 sm:gap-4">
          <Thumb m={value} className="size-16 shrink-0 sm:size-20 overflow-hidden rounded" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{value.fileName || value.alt || "Selected file"}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => setOpen(true)} className="rounded border border-line px-2.5 py-1 text-xs font-semibold hover:bg-sand">Change</button>
              <button type="button" onClick={() => onChange(null)} className="rounded border border-line px-2.5 py-1 text-xs font-semibold text-sold hover:bg-red-50">Remove</button>
            </div>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center justify-center gap-2 rounded-md border-2 border-dashed border-line bg-white py-6 text-sm font-semibold text-navy hover:border-navy">
          <IconPlus /> Choose {accept}
        </button>
      )}
      {hint && <p className="field-hint">{hint}</p>}
      <MediaPicker open={open} onClose={() => setOpen(false)} accept={accept} onSelect={(items) => onChange(items[0] ?? null)} />
    </div>
  );
}

export function MediaListField({ label, hint, value, onChange, accept = "image", max = 40 }: { label: string; hint?: string; value: MediaItem[]; onChange: (m: MediaItem[]) => void; accept?: "image" | "video"; max?: number }) {
  const [open, setOpen] = useState(false);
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
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {value.map((m, i) => (
          <li key={m._id} className="group relative aspect-square overflow-hidden rounded-md border border-line bg-white">
            <Thumb m={m} className="size-full" />
            {i === 0 && accept === "image" && <span className="absolute left-1.5 top-1.5 rounded bg-ink px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">Cover</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/80 to-transparent p-1.5 pt-6">
              <span className="flex gap-1">
                <button type="button" aria-label="Move left" onClick={() => move(i, -1)} disabled={i === 0} className="grid size-7 place-items-center rounded bg-white/90 disabled:opacity-30"><IconChevron dir="left" /></button>
                <button type="button" aria-label="Move right" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="grid size-7 place-items-center rounded bg-white/90 disabled:opacity-30"><IconChevron /></button>
              </span>
              <button type="button" aria-label="Remove" onClick={() => onChange(value.filter((x) => x._id !== m._id))} className="grid size-7 place-items-center rounded bg-white/90 text-sold"><IconTrash /></button>
            </div>
          </li>
        ))}
        {value.length < max && (
          <li>
            <button type="button" onClick={() => setOpen(true)} className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-line bg-white text-sm font-semibold text-navy hover:border-navy">
              <IconPlus /> Add {accept === "video" ? "videos" : "photos"}
            </button>
          </li>
        )}
      </ul>
      <MediaPicker
        open={open}
        multiple
        accept={accept}
        onClose={() => setOpen(false)}
        onSelect={(items) => {
          const ids = new Set(value.map((v) => v._id));
          onChange([...value, ...items.filter((x) => !ids.has(x._id))].slice(0, max));
        }}
      />
    </div>
  );
}
