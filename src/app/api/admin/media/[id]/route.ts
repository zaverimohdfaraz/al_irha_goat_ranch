import { adminRoute, ok, readJson, ApiError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Media } from "@/models";
import { mediaUpdateSchema } from "@/lib/schemas";
import { deleteFile } from "@/lib/storage";
import { findMediaUsage, removeMediaReferences } from "@/lib/media-refs";
import { refreshSite } from "@/lib/revalidate";

type Ctx = { params: Promise<{ id: string }> };
async function getId(ctx: Ctx) {
  const { id } = await ctx.params;
  if (!/^[a-f0-9]{24}$/i.test(id)) throw new ApiError(404, "File not found.");
  return id;
}

// Returns the file plus where it is used, so the CMS can warn before deleting.
export const GET = adminRoute<Ctx>(async (_req, ctx) => {
  const id = await getId(ctx);
  await connectDB();
  const item = await Media.findById(id).lean();
  if (!item) throw new ApiError(404, "File not found.");
  return ok({ item, usage: await findMediaUsage(id) });
});

export const PATCH = adminRoute<Ctx>(async (req, ctx) => {
  const id = await getId(ctx);
  const data = mediaUpdateSchema.parse(await readJson(req));
  await connectDB();
  const item = await Media.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
  if (!item) throw new ApiError(404, "File not found.");
  refreshSite();
  return ok({ item });
});

// 1) delete from storage, 2) clear every reference, 3) delete the record.
export const DELETE = adminRoute<Ctx>(async (_req, ctx) => {
  const id = await getId(ctx);
  await connectDB();
  const media = await Media.findById(id);
  if (!media) throw new ApiError(404, "File not found. It may already be deleted.");
  if (media.provider === "cloudinary" && media.publicId) {
    await deleteFile(media.publicId, media.resourceType as "image" | "video");
  }
  await removeMediaReferences(id);
  await media.deleteOne();
  refreshSite();
  return ok({ ok: true });
});
