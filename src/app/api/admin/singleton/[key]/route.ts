import { adminRoute, ok, readJson, ApiError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { singletons, isSingleton } from "@/lib/resources";
import { singletonSchemas } from "@/lib/schemas";
import { refreshSite } from "@/lib/revalidate";

type Ctx = { params: Promise<{ key: string }> };

async function resolve(ctx: Ctx) {
  const { key } = await ctx.params;
  if (!isSingleton(key)) throw new ApiError(404, "Unknown settings group.");
  return { name: key, ...singletons[key] };
}

export const GET = adminRoute<Ctx>(async (_req, ctx) => {
  const d = await resolve(ctx);
  await connectDB();
  let q = d.model.findOne({ key: d.key });
  for (const p of d.populate) q = q.populate(p);
  return ok({ item: (await q.lean()) ?? {} });
});

export const PUT = adminRoute<Ctx>(async (req, ctx) => {
  const d = await resolve(ctx);
  const data = singletonSchemas[d.name].parse(await readJson(req));
  await connectDB();
  const item = await d.model.findOneAndUpdate({ key: d.key }, { $set: { ...data, key: d.key } }, { new: true, upsert: true }).lean();
  refreshSite();
  return ok({ item });
});
