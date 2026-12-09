import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { STATUS, mediaRef, mediaRefs, seoFields, faqField, trashField } from "./common";

const ServiceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, default: "", trim: true },
    content: { type: String, default: "" },
    features: { type: [String], default: [] },
    showPricing: { type: Boolean, default: false },
    priceFrom: { type: Number, default: null },
    priceTo: { type: Number, default: null },
    priceUnit: { type: String, default: "per month", trim: true },
    priceNote: { type: String, default: "", trim: true },
    image: mediaRef,
    gallery: mediaRefs,
    status: { type: String, enum: STATUS, default: "published" },
    displayOrder: { type: Number, default: 0 },
    faqs: faqField,
    ...trashField,
    ...seoFields,
  },
  { timestamps: true }
);

export type ServiceDoc = InferSchemaType<typeof ServiceSchema>;
export const Service: Model<ServiceDoc> = models.Service || model<ServiceDoc>("Service", ServiceSchema);
