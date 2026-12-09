import "server-only";
import mongoose, { type Model } from "mongoose";
import { slugify } from "./slug";

/** Fill an empty slug from the title/name and make sure it is unique within the collection. */
export async function ensureSlug(model: Model<any>, data: Record<string, unknown>, from: string | undefined, excludeId?: string) { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!from || !("slug" in data)) return;
  const base = (data.slug as string) || slugify(String(data[from] ?? "")) || "item";
  let candidate = base;
  for (let i = 2; i < 200; i++) {
    const clash = await model.exists({ slug: candidate, ...(excludeId ? { _id: mongoose.trusted({ $ne: excludeId }) } : {}) });
    if (!clash) break;
    candidate = `${base}-${i}`;
  }
  data.slug = candidate;
}
