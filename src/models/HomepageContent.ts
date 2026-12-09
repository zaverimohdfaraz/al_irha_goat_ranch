import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { mediaRef } from "./common";

// Single document (key: "home") holding everything editable on the home page.
const HomepageContentSchema = new Schema(
  {
    key: { type: String, default: "home", unique: true },
    heroEyebrow: { type: String, default: "" },
    heroTitle: { type: String, default: "" },
    heroTagline: { type: String, default: "" },
    heroIntro: { type: String, default: "" },
    heroImage: mediaRef,
    heroVideo: mediaRef,
    ctaLabel: { type: String, default: "" },
    ctaHref: { type: String, default: "" },
    showStats: { type: Boolean, default: true },
    showIntro: { type: Boolean, default: true },
    introHeading: { type: String, default: "" },
    introBody: { type: String, default: "" },
    introHighlights: { type: [{ label: String, value: String }], default: [] },
    showGoats: { type: Boolean, default: true },
    goatsHeading: { type: String, default: "" },
    goatsNote: { type: String, default: "" },
  },
  { timestamps: true }
);

export type HomepageContentDoc = InferSchemaType<typeof HomepageContentSchema>;
export const HomepageContent: Model<HomepageContentDoc> =
  models.HomepageContent || model<HomepageContentDoc>("HomepageContent", HomepageContentSchema);
