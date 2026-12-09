import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Admin } from "@/models";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";
import { toErrorResponse, ApiError, readJson } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/ratelimit";

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const body = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email"), password: z.string().min(1, "Enter your password").max(200) });

export async function POST(req: Request) {
  try {
    if (!isDbConfigured()) throw new ApiError(503, "Database is not configured. Set MONGODB_URI first.");
    await connectDB();
    // Per-IP limit (stops password spraying across accounts) on top of the per-account lockout below.
    const ipLimit = await rateLimit(`login:ip:${clientIp(req)}`, 20, 15 * 60);
    if (!ipLimit.ok) throw new ApiError(429, "Too many sign-in attempts. Please wait 15 minutes and try again.");
    const { email, password } = body.parse(await readJson(req));
    const admin = await Admin.findOne({ email });
    const fail = new ApiError(401, "Incorrect email or password.");
    if (!admin) {
      await bcrypt.compare(password, "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali"); // even out timing
      throw fail;
    }
    if (admin.lockUntil && admin.lockUntil > new Date()) {
      throw fail; // same message as a wrong password, so lockouts don't reveal which accounts exist
    }
    const okPw = await bcrypt.compare(password, admin.passwordHash);
    if (!okPw) {
      const attempts = (admin.failedAttempts ?? 0) + 1;
      admin.failedAttempts = attempts >= MAX_ATTEMPTS ? 0 : attempts;
      admin.lockUntil = attempts >= MAX_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null;
      await admin.save();
      throw fail;
    }
    admin.failedAttempts = 0;
    admin.lockUntil = null;
    admin.lastLoginAt = new Date();
    await admin.save();
    const token = await signSession({ sub: String(admin._id), email: admin.email, name: admin.name ?? "Admin", ver: admin.sessionVersion ?? 1, role: admin.role ?? "owner" });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
    return res;
  } catch (err) {
    return toErrorResponse(err);
  }
}
