import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { STATUS, mediaRef, mediaRefs, seoFields, faqField, trashField } from "./common";

const PageSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    eyebrow: { type: String, default: "", trim: true },
    shortDescription: { type: String, default: "", trim: true },
    content: { type: String, default: "" },
    highlights: { type: [{ label: String, value: String }], default: [] },
    coverImage: mediaRef,
    images: mediaRefs,
    videos: mediaRefs,
    youtubeUrl: { type: String, default: "", trim: true },
    showInNav: { type: Boolean, default: false },
    showInFooter: { type: Boolean, default: true },
    status: { type: String, enum: STATUS, default: "draft" },
    displayOrder: { type: Number, default: 0 },
    faqs: faqField,
    ...trashField,
    ...seoFields,
  },
  { timestamps: true }
);

export type PageDoc = InferSchemaType<typeof PageSchema>;
export const Page: Model<PageDoc> = models.Page || model<PageDoc>("Page", PageSchema);
