import { z } from "zod";

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid reference");
const optionalId = objectId.nullable().optional().transform((v) => v ?? null);
const ids = z.array(objectId).max(40).default([]);
const text = (max = 200) => z.string().trim().max(max).default("");
const longText = z.string().max(50000).default("");
const status = z.enum(["published", "draft"]).default("draft");
const order = z.coerce.number().int().min(-9999).max(9999).default(0);
const money = z.coerce.number().min(0).max(100000000).nullable().optional().transform((v) => (v === undefined ? null : v));
const slug = z
  .string()
  .trim()
  .toLowerCase()
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only")
  .or(z.literal(""))
  .default("");
const pair = z.object({ label: z.string().trim().min(1, "Label is required").max(60), value: z.string().trim().max(300).default("") });
const faqs = z.array(z.object({ question: z.string().trim().min(1, "Question is required").max(200), answer: z.string().trim().max(2000).default("") })).max(20).default([]);
const seo = {
  seoTitle: text(120),
  seoDescription: text(320),
  ogTitle: text(120),
  ogDescription: text(320),
  ogImage: z.string().regex(/^[a-f0-9]{24}$/i).nullable().optional().transform((v) => v ?? null),
  canonicalUrl: z.string().trim().max(500).refine((v) => v === "" || /^https:\/\/[^\s]+$/i.test(v), "Must be a full https:// URL").default(""),
  noindex: z.boolean().default(false),
  faqs,
};
const url = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Must start with http:// or https://")
  .default("");
const href = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^(https?:\/\/|\/|#|tel:|mailto:)/i.test(v), "Use a full URL, a /page path or #section")
  .default("");

// Reserved paths that a CMS page must not take over.
const RESERVED = ["admin", "api", "palai", "breeding", "breeds", "gallery", "contact", "services", "goats"];

export const schemas = {
  goats: z.object({
    tag: text(30),
    name: text(80),
    breed: optionalId,
    sex: z.enum(["male", "female"]).default("male"),
    saleStatus: z.enum(["available", "reserved", "sold"]).default("available"),
    price: money,
    showPrice: z.boolean().default(false),
    images: ids,
    video: optionalId,
    details: z.array(pair).max(30).default([]),
    notes: text(2000),
    status,
    displayOrder: order,
  }),
  breeds: z.object({
    name: z.string().trim().min(1, "Breed name is required").max(80),
    slug,
    origin: text(120),
    shortDescription: text(400),
    content: longText,
    isSpeciality: z.boolean().default(false),
    availability: z.enum(["available", "limited", "on-request", "unavailable"]).default("on-request"),
    traits: z.array(pair).max(20).default([]),
    image: optionalId,
    gallery: ids,
    status,
    displayOrder: order,
    ...seo,
  }),
  services: z.object({
    title: z.string().trim().min(1, "Title is required").max(100),
    slug,
    shortDescription: text(400),
    content: longText,
    features: z.array(z.string().trim().min(1).max(160)).max(30).default([]),
    showPricing: z.boolean().default(false),
    priceFrom: money,
    priceTo: money,
    priceUnit: text(40),
    priceNote: text(300),
    image: optionalId,
    gallery: ids,
    status,
    displayOrder: order,
    ...seo,
  }),
  pages: z.object({
    title: z.string().trim().min(1, "Title is required").max(120),
    slug: slug.refine((s) => !RESERVED.includes(s), "This address is reserved by the website. Choose another slug."),
    eyebrow: text(80),
    shortDescription: text(400),
    content: longText,
    highlights: z.array(pair).max(12).default([]),
    coverImage: optionalId,
    images: ids,
    videos: ids,
    youtubeUrl: url,
    showInNav: z.boolean().default(false),
    showInFooter: z.boolean().default(true),
    status,
    displayOrder: order,
    ...seo,
  }),
  gallery: z
    .object({
      media: optionalId,
      youtubeUrl: url,
      caption: text(200),
      category: text(60),
      status,
      displayOrder: order,
    })
    .refine((g) => g.media || g.youtubeUrl, { message: "Choose a photo/video or paste a YouTube link", path: ["media"] }),
};

export const singletonSchemas = {
  home: z.object({
    heroEyebrow: text(120),
    heroTitle: text(120),
    heroTagline: text(160),
    heroIntro: text(600),
    heroImage: optionalId,
    heroVideo: optionalId,
    ctaLabel: text(40),
    ctaHref: href,
    showStats: z.boolean().default(true),
    showIntro: z.boolean().default(true),
    introHeading: text(160),
    introBody: z.string().max(5000).default(""),
    introHighlights: z.array(pair).max(8).default([]),
    showGoats: z.boolean().default(true),
    goatsHeading: text(120),
    goatsNote: text(300),
  }),
  settings: z.object({
    siteName: z.string().trim().min(1, "Site name is required").max(80),
    shortName: text(40),
    tagline: text(160),
    logoLight: optionalId,
    logoDark: optionalId,
    showWordmark: z.boolean().default(true),
    phones: z.array(z.string().trim().min(5).max(20)).max(5).default([]),
    whatsapp: z
      .string()
      .trim()
      .max(20)
      .refine((v) => v === "" || /^\+?[0-9 ]{8,16}$/.test(v), "Digits only, with country code, e.g. 918652535823")
      .default(""),
    email: z.string().trim().max(120).refine((v) => v === "" || /^\S+@\S+\.\S+$/.test(v), "Invalid email").default(""),
    address: text(400),
    locationLabel: text(120),
    mapsUrl: url,
    mapEmbedQuery: text(300),
    hours: text(120),
    instagram: url,
    youtube: url,
    facebook: url,
    footerDescription: text(500),
    footerNote: text(300),
    enquiryTemplate: text(300),
    siteUrl: z.string().trim().max(200).refine((v) => v === "" || /^https?:\/\/[a-z0-9.-]+(:\d+)?$/i.test(v), "Use the bare domain, e.g. https://alirhagoatranch.com (no trailing slash)").default(""),
    geoLat: z.coerce.number().min(-90).max(90).nullable().optional().transform((v) => (v === undefined ? null : v)),
    geoLng: z.coerce.number().min(-180).max(180).nullable().optional().transform((v) => (v === undefined ? null : v)),
    openingHoursSpec: text(120),
    seoDefaultTitle: text(120),
    seoDefaultDescription: text(320),
    seoKeywords: text(300),
    ogImage: optionalId,
  }),
};

export const mediaUpdateSchema = z.object({ alt: text(200).optional(), folder: text(60).optional(), fileName: text(200).optional() });

export type ResourceKey = keyof typeof schemas;
export type SingletonKey = keyof typeof singletonSchemas;
