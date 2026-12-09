import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { adminRoute, readJson, ApiError } from "@/lib/api";
import { Admin } from "@/models";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";

const changePassword = z.object({
  action: z.literal("password"),
  currentPassword: z.string().min(1, "Enter your current password").max(200),
  newPassword: z.string().min(10, "Use at least 10 characters").max(200),
});
const signOutEverywhere = z.object({ action: z.literal("revoke") });

// POST { action: "password", currentPassword, newPassword }  — change password (signs out other devices)
// POST { action: "revoke" }                                   — sign out on every device
export const POST = adminRoute(async (req, _ctx, session) => {
  const body = z.union([changePassword, signOutEverywhere]).parse(await readJson(req));
  const admin = await Admin.findById(session.sub);
  if (!admin) throw new ApiError(401, "Account not found.");
  if (body.action === "password") {
    if (!(await bcrypt.compare(body.currentPassword, admin.passwordHash))) throw new ApiError(400, "Current password is incorrect.", { currentPassword: "Incorrect password" });
    admin.passwordHash = await bcrypt.hash(body.newPassword, 12);
  }
  admin.sessionVersion = (admin.sessionVersion ?? 1) + 1;
  await admin.save();
  const res = NextResponse.json({ ok: true });
  if (body.action === "password") {
    // Keep this device signed in with a fresh session.
    res.cookies.set(SESSION_COOKIE, await signSession({ sub: String(admin._id), email: admin.email, name: admin.name ?? "Admin", ver: admin.sessionVersion, role: admin.role ?? "owner" }), sessionCookieOptions);
  } else {
    res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  }
  return res;
});
