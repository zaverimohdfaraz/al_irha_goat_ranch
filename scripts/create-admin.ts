/**
 * Create an admin, or reset an existing admin's password (there is no public sign-up or email reset).
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='long-new-password' npm run create-admin
 * Resetting a password also signs that admin out on every device.
 */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db";
import { Admin } from "../src/models";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD.");
  if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters.");
  await connectDB();
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await Admin.findOne({ email });
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.sessionVersion = (existing.sessionVersion ?? 1) + 1;
    existing.failedAttempts = 0;
    existing.lockUntil = null;
    await existing.save();
    console.log(`Password reset for ${email}. All existing sessions were signed out.`);
  } else {
    await Admin.create({ email, passwordHash, name: "Owner", role: "owner" });
    console.log(`Admin created: ${email}`);
  }
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error(e.message ?? e);
  await mongoose.disconnect();
  process.exit(1);
});
