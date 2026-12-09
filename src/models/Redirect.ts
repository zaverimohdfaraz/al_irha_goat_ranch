import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// Created automatically when a published page/breed/service changes its slug, so old links keep working.
const RedirectSchema = new Schema({ from: { type: String, required: true, unique: true }, to: { type: String, required: true } }, { timestamps: true });

export type RedirectDoc = InferSchemaType<typeof RedirectSchema>;
export const Redirect: Model<RedirectDoc> = models.Redirect || model<RedirectDoc>("Redirect", RedirectSchema);
