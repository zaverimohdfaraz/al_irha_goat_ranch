import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { STATUS, trashField } from "./common";

const GalleryItemSchema = new Schema(
  {
    media: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    // Alternative to an uploaded file: a YouTube link (farm tours, reels uploaded to YouTube)
    youtubeUrl: { type: String, default: "", trim: true },
    caption: { type: String, default: "", trim: true },
    category: { type: String, default: "Farm", trim: true },
    status: { type: String, enum: STATUS, default: "published" },
    displayOrder: { type: Number, default: 0 },
    ...trashField,
  },
  { timestamps: true }
);

export type GalleryItemDoc = InferSchemaType<typeof GalleryItemSchema>;
export const GalleryItem: Model<GalleryItemDoc> = models.GalleryItem || model<GalleryItemDoc>("GalleryItem", GalleryItemSchema);
