import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { STATUS, mediaRef, mediaRefs, trashField } from "./common";

// Free-form detail rows (Age, Weight, Height, Born, Vaccination...) added with "+ Add detail" in the CMS.
const DetailSchema = new Schema({ label: { type: String, required: true, trim: true }, value: { type: String, default: "", trim: true } }, { _id: false });

const GoatSchema = new Schema(
  {
    tag: { type: String, default: "", trim: true },
    name: { type: String, default: "", trim: true },
    breed: { type: Schema.Types.ObjectId, ref: "Breed", default: null },
    sex: { type: String, enum: ["male", "female"], default: "male" },
    saleStatus: { type: String, enum: ["available", "reserved", "sold"], default: "available" },
    price: { type: Number, default: null },
    showPrice: { type: Boolean, default: false },
    images: mediaRefs,
    video: mediaRef,
    details: { type: [DetailSchema], default: [] },
    notes: { type: String, default: "", trim: true },
    status: { type: String, enum: STATUS, default: "published" },
    displayOrder: { type: Number, default: 0 },
    ...trashField,
  },
  { timestamps: true }
);
GoatSchema.index({ status: 1, displayOrder: 1 });

export type GoatDoc = InferSchemaType<typeof GoatSchema>;
export const Goat: Model<GoatDoc> = models.Goat || model<GoatDoc>("Goat", GoatSchema);
