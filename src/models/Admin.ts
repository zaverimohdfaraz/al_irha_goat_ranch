import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const AdminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: "Admin" },
    // Only "owner" exists today; the field is here so editor-style roles can be added later.
    role: { type: String, enum: ["owner", "editor"], default: "owner" },
    // Bumped on password change / "sign out everywhere" to invalidate existing sessions.
    sessionVersion: { type: Number, default: 1 },
    passwordHash: { type: String, required: true },
    failedAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export type AdminDoc = InferSchemaType<typeof AdminSchema>;
export const Admin: Model<AdminDoc> = models.Admin || model<AdminDoc>("Admin", AdminSchema);
