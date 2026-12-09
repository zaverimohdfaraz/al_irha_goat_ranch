import { adminRoute, ok, readJson, ApiError } from "@/lib/api";
import { resources, isResource } from "@/lib/resources";
import { schemas } from "@/lib/schemas";
import { ensureSlug } from "@/lib/crud";
import { refreshSite } from "@/lib/revalidate";
import { Redirect } from "@/models";

type Ctx = { params: Promise<{ resource: string; id: string }> };

async function resolve(ctx: Ctx) {
  const { resource, id } = await ctx.params;
  if (!isResource(resource)) throw new ApiError(404, "Unknown content type.");
  if (!/^[a-f0-9]{24}$/i.test(id)) throw new ApiError(404, "Item not found.");
  return { key: resource, id, ...resources[resource] };
}

export const GET = adminRoute<Ctx>(async (_req, ctx) => {
  const d = await resolve(ctx);
  let q = d.model.findById(d.id);
  for (const p of d.populate) q = q.populate(p);
  const item = await q.lean();
  if (!item) throw new ApiError(404, "Item not found. It may have been deleted.");
  return ok({ item });
});

export const PUT = adminRoute<Ctx>(async (req, ctx) => {
  const d = await resolve(ctx);
  const data = schemas[d.key].parse(await readJson(req)) as Record<string, unknown>;
  await ensureSlug(d.model, data, d.slugFrom, d.id);
  const before = await d.model.findById(d.id).select("slug status").lean<{ slug?: string; status?: string }>();
  if (!before) throw new ApiError(404, "Item not found. It may have been deleted.");
  const item = await d.model.findByIdAndUpdate(d.id, { $set: data }, { new: true, runValidators: true }).lean();

  // Keep old links working: a published item whose slug changed gets a permanent redirect.
  if (d.publicPath && before.slug && data.slug && before.slug !== data.slug && before.status === "published") {
    const from = d.publicPath(before.slug);
    const to = d.publicPath(String(data.slug));
    await Redirect.updateMany({ to: from }, { $set: { to } }); // collapse chains (a → b → c becomes a → c)
    await Redirect.deleteMany({ from: to }); // the new address is live again
    await Redirect.findOneAndUpdate({ from }, { $set: { from, to } }, { upsert: true });
  }
  refreshSite();
  return ok({ item });
});

// Quick actions: publish/unpublish, sale status, order, restore from trash.
export const PATCH = adminRoute<Ctx>(async (req, ctx) => {
  const d = await resolve(ctx);
  const body = (await readJson(req)) as Record<string, unknown>;
  const patch: Record<string, unknown> = {};
  if ("status" in body) {
    if (!["published", "draft"].includes(String(body.status))) throw new ApiError(400, "Invalid status.");
    patch.status = body.status;
  }
  if ("saleStatus" in body) {
    if (d.key !== "goats" || !["available", "reserved", "sold"].includes(String(body.saleStatus))) throw new ApiError(400, "Invalid sale status.");
    patch.saleStatus = body.saleStatus;
  }
  if ("displayOrder" in body) {
    const n = Number(body.displayOrder);
    if (!Number.isInteger(n) || Math.abs(n) > 9999) throw new ApiError(400, "Invalid order.");
    patch.displayOrder = n;
  }
  if (body.restore === true) patch.deletedAt = null;
  if (!Object.keys(patch).length) throw new ApiError(400, "Nothing to update.");
  const item = await d.model.findByIdAndUpdate(d.id, { $set: patch }, { new: true }).lean();
  if (!item) throw new ApiError(404, "Item not found.");
  refreshSite();
  return ok({ item });
});

// First delete moves the item to Trash (restorable). Deleting from Trash (?permanent=1) removes it for good.
export const DELETE = adminRoute<Ctx>(async (req, ctx) => {
  const d = await resolve(ctx);
  const permanent = new URL(req.url).searchParams.get("permanent") === "1";
  const doc = await d.model.findById(d.id).select("deletedAt").lean<{ deletedAt?: Date | null }>();
  if (!doc) throw new ApiError(404, "Item not found. It may already be deleted.");
  if (permanent) {
    if (!doc.deletedAt) throw new ApiError(400, "Move the item to Trash before deleting it permanently.");
    await d.model.findByIdAndDelete(d.id);
  } else {
    await d.model.findByIdAndUpdate(d.id, { $set: { deletedAt: new Date() } });
  }
  refreshSite();
  return ok({ ok: true, permanent });
});
