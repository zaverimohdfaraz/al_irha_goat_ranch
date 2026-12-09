import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const MediaSchema = new Schema(
  {
    url: { type: String, required: true },
    // "cloudinary" = uploaded through the CMS; "static" = bundled with the site (seed photos)
    provider: { type: String, enum: ["cloudinary", "static"], default: "cloudinary" },
    publicId: { type: String, default: "" },
    resourceType: { type: String, enum: ["image", "video"], required: true },
    fileName: { type: String, required: true },
    mimeType: { type: String, default: "" },
    format: { type: String, default: "" },
    size: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    duration: { type: Number, default: 0 },
    alt: { type: String, default: "", trim: true },
    folder: { type: String, default: "General", trim: true },
  },
  { timestamps: true }
);
MediaSchema.index({ createdAt: -1 });
MediaSchema.index({ folder: 1 });

export type MediaDoc = InferSchemaType<typeof MediaSchema>;
export const Media: Model<MediaDoc> = models.Media || model<MediaDoc>("Media", MediaSchema);
