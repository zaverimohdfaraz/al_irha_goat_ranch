export function formatINR(n: number | null | undefined) {
  if (n === null || n === undefined) return "";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function waLink(number: string, text?: string) {
  const digits = number.replace(/\D/g, "");
  if (!digits) return "";
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function telLink(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function youtubeId(url: string) {
  const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/.exec(url || "");
  return m ? m[1] : null;
}

export function goatLabel(g: { tag?: string; name?: string }) {
  return [g.tag ? `#${g.tag.replace(/^#/, "")}` : "", g.name].filter(Boolean).join(" ") || "this goat";
}

export const AVAILABILITY_LABEL: Record<string, string> = {
  available: "Available",
  limited: "Limited",
  "on-request": "On request",
  unavailable: "Not available now",
};

/** Still frame for a video: Cloudinary serves a JPG frame at the same path; seed clips ship a matching .jpg. */
export function videoPoster(url: string) {
  return url.replace(/\.(mp4|mov|webm|m4v)(\?.*)?$/i, ".jpg");
}
