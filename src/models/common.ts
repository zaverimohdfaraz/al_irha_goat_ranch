import { Schema } from "mongoose";

export const STATUS = ["published", "draft"] as const;
export const mediaRef = { type: Schema.Types.ObjectId, ref: "Media", default: null };
export const mediaRefs = [{ type: Schema.Types.ObjectId, ref: "Media" }];
export const seoFields = {
  seoTitle: { type: String, default: "", trim: true, maxlength: 120 },
  seoDescription: { type: String, default: "", trim: true, maxlength: 320 },
  ogTitle: { type: String, default: "", trim: true, maxlength: 120 },
  ogDescription: { type: String, default: "", trim: true, maxlength: 320 },
  ogImage: { type: Schema.Types.ObjectId, ref: "Media", default: null },
  canonicalUrl: { type: String, default: "", trim: true },
  noindex: { type: Boolean, default: false },
};
// Question/answer pairs rendered as an FAQ section (+ FAQPage JSON-LD)
export const faqField = { type: [new Schema({ question: { type: String, required: true, trim: true }, answer: { type: String, default: "", trim: true } }, { _id: false })], default: [] };
// Soft delete: items go to Trash first and can be restored
export const trashField = { deletedAt: { type: Date, default: null } };
