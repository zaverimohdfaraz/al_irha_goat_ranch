import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { STATUS, mediaRef, mediaRefs, seoFields, faqField, trashField } from "./common";

const BreedSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    origin: { type: String, default: "", trim: true },
    shortDescription: { type: String, default: "", trim: true },
    content: { type: String, default: "" },
    isSpeciality: { type: Boolean, default: false },
    availability: { type: String, enum: ["available", "limited", "on-request", "unavailable"], default: "on-request" },
    traits: { type: [{ label: String, value: String }], default: [] },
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

export type BreedDoc = InferSchemaType<typeof BreedSchema>;
export const Breed: Model<BreedDoc> = models.Breed || model<BreedDoc>("Breed", BreedSchema);
