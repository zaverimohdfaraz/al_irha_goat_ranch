import mongoose from "mongoose";
import { adminRoute, ok, readJson, ApiError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { resources, isResource } from "@/lib/resources";
import { schemas } from "@/lib/schemas";
import { ensureSlug } from "@/lib/crud";
import { refreshSite } from "@/lib/revalidate";

type Ctx = { params: Promise<{ resource: string }> };

function def(resource: string) {
  if (!isResource(resource)) throw new ApiError(404, "Unknown content type.");
  return { key: resource, ...resources[resource] };
}

export const GET = adminRoute<Ctx>(async (req, { params }) => {
  const d = def((await params).resource);
  await connectDB();
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim();
  const status = url.searchParams.get("status");
  const trash = url.searchParams.get("trash") === "1";
  const filter: Record<string, unknown> = { deletedAt: trash ? mongoose.trusted({ $ne: null }) : null };
  if (status === "published" || status === "draft") filter.status = status;
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = d.search.map((f) => ({ [f]: rx }));
  }
  let query = d.model.find(filter).sort(d.sort).limit(500);
  for (const p of d.populate) query = query.populate(p);
  return ok({ items: await query.lean() });
});

export const POST = adminRoute<Ctx>(async (req, { params }) => {
  const d = def((await params).resource);
  const data = schemas[d.key].parse(await readJson(req)) as Record<string, unknown>;
  await connectDB();
  await ensureSlug(d.model, data, d.slugFrom);
  const doc = await d.model.create(data);
  refreshSite();
  return ok({ item: doc.toObject() }, 201);
});
