import "server-only";
import { RateLimit } from "@/models";
import { connectDB } from "./db";

/** Fixed-window rate limit backed by MongoDB (works across Vercel serverless instances). */
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  await connectDB();
  const now = new Date();
  const doc = await RateLimit.findOneAndUpdate(
    { key },
    [
      {
        $set: {
          count: { $cond: [{ $lt: ["$expiresAt", now] }, 1, { $add: [{ $ifNull: ["$count", 0] }, 1] }] },
          expiresAt: { $cond: [{ $lt: ["$expiresAt", now] }, new Date(now.getTime() + windowSeconds * 1000), { $ifNull: ["$expiresAt", new Date(now.getTime() + windowSeconds * 1000)] }] },
        },
      },
    ],
    { upsert: true, new: true, updatePipeline: true } // Mongoose 9 requires opting in to pipeline updates
  ).lean();
  const count = doc?.count ?? 1;
  return { ok: count <= limit, remaining: Math.max(0, limit - count), resetAt: doc?.expiresAt ?? now };
}

export function clientIp(req: Request) {
  // Vercel sets x-forwarded-for; the first entry is the client.
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}
