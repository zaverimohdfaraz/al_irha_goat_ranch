import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { mediaRef } from "./common";

// Single document (key: "site").
const SiteSettingsSchema = new Schema(
  {
    key: { type: String, default: "site", unique: true },
    siteName: { type: String, default: "Al Irha Goat Ranch" },
    shortName: { type: String, default: "Al Irha" },
    tagline: { type: String, default: "" },
    logoLight: mediaRef, // white logo for dark backgrounds (hero, footer)
    logoDark: mediaRef, // dark logo for light backgrounds (navbar on scroll, admin)
    showWordmark: { type: Boolean, default: true }, // turn off if the uploaded logo already contains the name
    phones: { type: [String], default: [] },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    locationLabel: { type: String, default: "" },
    mapsUrl: { type: String, default: "" },
    mapEmbedQuery: { type: String, default: "" },
    hours: { type: String, default: "" },
    instagram: { type: String, default: "" },
    youtube: { type: String, default: "" },
    facebook: { type: String, default: "" },
    footerDescription: { type: String, default: "" },
    footerNote: { type: String, default: "" },
    enquiryTemplate: { type: String, default: "" },
    siteUrl: { type: String, default: "" }, // production domain, used for canonical URLs, sitemap & JSON-LD
    geoLat: { type: Number, default: null }, // only fill in if verified
    geoLng: { type: Number, default: null },
    openingHoursSpec: { type: String, default: "" }, // e.g. "Mo-Su 00:00-23:59" — only if verified
    seoDefaultTitle: { type: String, default: "" },
    seoDefaultDescription: { type: String, default: "" },
    seoKeywords: { type: String, default: "" },
    ogImage: mediaRef,
  },
  { timestamps: true }
);

export type SiteSettingsDoc = InferSchemaType<typeof SiteSettingsSchema>;
export const SiteSettings: Model<SiteSettingsDoc> = models.SiteSettings || model<SiteSettingsDoc>("SiteSettings", SiteSettingsSchema);
