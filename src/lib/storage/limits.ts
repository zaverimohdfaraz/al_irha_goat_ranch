// Shared between browser and server so both enforce the same rules.
export const IMAGE_FORMATS = ["jpg", "jpeg", "png", "webp", "avif", "gif"];
export const VIDEO_FORMATS = ["mp4", "mov", "webm", "m4v"];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB (Cloudinary free plan limit)

export function kindFromFile(file: { type: string; name: string }): "image" | "video" | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (file.type.startsWith("image/") && IMAGE_FORMATS.includes(ext === "jpeg" ? "jpeg" : ext)) return "image";
  if (file.type.startsWith("video/") && VIDEO_FORMATS.includes(ext)) return "video";
  if (IMAGE_FORMATS.includes(ext)) return "image";
  if (VIDEO_FORMATS.includes(ext)) return "video";
  return null;
}

export function formatBytes(n: number) {
  if (!n) return "—";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
