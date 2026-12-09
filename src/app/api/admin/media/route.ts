import { z } from "zod";
import { adminRoute, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Media } from "@/models";
import { verifyUpload } from "@/lib/storage";

export const GET = adminRoute(async (req) => {
  await connectDB();
  const url = new URL(req.url);
  const type = url.searchParams.get("type");
  const folder = url.searchParams.get("folder");
  const q = url.searchParams.get("q")?.trim();
  const filter: Record<string, unknown> = {};
  if (type === "image" || type === "video") filter.resourceType = type;
  if (folder) filter.folder = folder;
  if (q) filter.$or = [{ fileName: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") }, { alt: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") }];
  const [items, folders] = await Promise.all([Media.find(filter).sort({ createdAt: -1 }).limit(500).lean(), Media.distinct("folder")]);
  return ok({ items, folders: folders.filter(Boolean).sort() });
});

const registerSchema = z.object({
  upload: z.object({
    public_id: z.string().min(1),
    version: z.union([z.number(), z.string()]),
    signature: z.string().min(1),
    secure_url: z.string().url(),
    resource_type: z.string(),
    format: z.string().optional(),
    bytes: z.number().optional(),
    width: z.number().optional(),
    height: z.number().optional(),
    duration: z.number().optional(),
    original_filename: z.string().optional(),
  }),
  fileName: z.string().trim().max(200).default(""),
  mimeType: z.string().max(100).default(""),
  folder: z.string().trim().max(60).default("General"),
  alt: z.string().trim().max(200).default(""),
});

// Called by the browser right after it uploads a file to Cloudinary.
export const POST = adminRoute(async (req) => {
  const body = registerSchema.parse(await readJson(req));
  const kind = await verifyUpload(body.upload);
  await connectDB();
  const u = body.upload;
  const media = await Media.create({
    url: u.secure_url,
    provider: "cloudinary",
    publicId: u.public_id,
    resourceType: kind,
    fileName: body.fileName || `${u.original_filename ?? "file"}.${u.format ?? ""}`,
    mimeType: body.mimeType,
    format: u.format ?? "",
    size: u.bytes ?? 0,
    width: u.width ?? 0,
    height: u.height ?? 0,
    duration: u.duration ?? 0,
    folder: body.folder || "General",
    alt: body.alt,
  });
  return ok({ item: media.toObject() }, 201);
});
