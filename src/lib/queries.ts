import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connectDB, isDbConfigured } from "./db";
import { SITE_TAG } from "./revalidate";
import { resources, singletons } from "./resources";
import * as seed from "./seed-data";
import type { BreedDTO, GalleryDTO, GoatDTO, HomeDTO, MediaDTO, PageDTO, ServiceDTO, SettingsDTO } from "./types";

/**
 * Public read-only data access. Only published content is returned.
 * If MONGODB_URI is not set (e.g. a first local run), the site renders the seed content
 * as a read-only preview so the design can be checked before the database is connected.
 */

const plain = <T,>(v: unknown): T => JSON.parse(JSON.stringify(v));

// ---------- preview (no database) ----------
const demoMedia = new Map<string, MediaDTO>(
  seed.SEED_MEDIA.map((m) => [m.key, { _id: m.key, url: m.url, resourceType: m.resourceType ?? "image", alt: m.alt, width: m.width, height: m.height, provider: "static" }])
);
const dm = (key: string | null | undefined) => (key ? demoMedia.get(key) ?? null : null);
const dms = (keys: string[]) => keys.map((k) => demoMedia.get(k)).filter(Boolean) as MediaDTO[];
const SEO_DEFAULTS = { seoTitle: "", seoDescription: "", ogTitle: "", ogDescription: "", ogImage: null, canonicalUrl: "", noindex: false, faqs: [] };
const demoBreeds: BreedDTO[] = seed.SEED_BREEDS.map((b, i) => ({
  ...b,
  _id: `b${i}`,
  availability: b.availability as BreedDTO["availability"],
  ...SEO_DEFAULTS,
  status: "published",
  image: dm(b.image),
  gallery: dms(b.gallery),
}));
const demo = {
  settings: { ...seed.SEED_SETTINGS, siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "", logoLight: dm(seed.SEED_SETTINGS.logoLight), logoDark: dm(seed.SEED_SETTINGS.logoDark), ogImage: dm(seed.SEED_SETTINGS.ogImage) } as SettingsDTO,
  home: { ...seed.SEED_HOME, heroImage: dm(seed.SEED_HOME.heroImage), heroVideo: null } as HomeDTO,
  breeds: demoBreeds,
  services: seed.SEED_SERVICES.map((s, i) => ({ ...SEO_DEFAULTS, ...s, _id: `s${i}`, status: "published", image: dm(s.image), gallery: dms(s.gallery) })) as ServiceDTO[],
  pages: seed.SEED_PAGES.map((p, i) => ({ ...SEO_DEFAULTS, ...p, _id: `p${i}`, status: "published", coverImage: dm(p.coverImage), images: dms(p.images), videos: dms(p.videos) })) as PageDTO[],
  goats: seed.SEED_GOATS.map((g, i) => {
    const b = demoBreeds.find((x) => x.slug === g.breed);
    return { ...g, _id: `g${i}`, status: "published", breed: b ? { _id: b._id, name: b.name, slug: b.slug } : null, images: dms(g.images), video: null };
  }) as GoatDTO[],
  gallery: seed.SEED_GALLERY.map((g, i) => ({ ...g, _id: `gl${i}`, media: dm(g.media) })) as GalleryDTO[],
};

// ---------- database ----------
async function list<T>(key: keyof typeof resources, filter: Record<string, unknown> = {}): Promise<T[]> {
  await connectDB();
  const def = resources[key];
  let q = def.model.find({ status: "published", deletedAt: null, ...filter }).sort(def.sort);
  for (const p of def.populate) q = q.populate(p);
  return plain<T[]>(await q.lean());
}
async function one<T>(key: keyof typeof resources, filter: Record<string, unknown>): Promise<T | null> {
  await connectDB();
  const def = resources[key];
  let q = def.model.findOne({ status: "published", deletedAt: null, ...filter });
  for (const p of def.populate) q = q.populate(p);
  const doc = await q.lean();
  return doc ? plain<T>(doc) : null;
}
async function single<T>(key: keyof typeof singletons, fallback: T): Promise<T> {
  await connectDB();
  const def = singletons[key];
  let q = def.model.findOne({ key: def.key });
  for (const p of def.populate) q = q.populate(p);
  const doc = await q.lean();
  return doc ? { ...fallback, ...plain<T>(doc) } : fallback;
}

const db = isDbConfigured();
const noMedia = { logoLight: null, logoDark: null, ogImage: null };

// Database reads go through the Next.js data cache, so pages (rendered per request, never at build time)
// don't hit MongoDB on every visit. refreshSite() clears the tag on any CMS change; 1h is a safety net.
const cached = <A extends unknown[], T>(name: string, fn: (...args: A) => Promise<T>) =>
  unstable_cache(fn, ["public-v1", name], { tags: [SITE_TAG], revalidate: 3600 });

const dbSettings = cached("settings", () => single<SettingsDTO>("settings", { ...seed.SEED_SETTINGS, ...noMedia } as SettingsDTO));
const dbHome = cached("home", () => single<HomeDTO>("home", { ...seed.SEED_HOME, heroImage: null, heroVideo: null } as HomeDTO));
const dbGoats = cached("goats", () => list<GoatDTO>("goats"));
const dbBreeds = cached("breeds", () => list<BreedDTO>("breeds"));
const dbBreed = cached("breed", (slug: string) => one<BreedDTO>("breeds", { slug }));
const dbServices = cached("services", () => list<ServiceDTO>("services"));
const dbService = cached("service", (slug: string) => one<ServiceDTO>("services", { slug }));
const dbPages = cached("pages", () => list<PageDTO>("pages"));
const dbPage = cached("page", (slug: string) => one<PageDTO>("pages", { slug }));
const dbGallery = cached("gallery", () => list<GalleryDTO>("gallery"));

export const getSettings = cache(async (): Promise<SettingsDTO> =>
  db ? dbSettings() : demo.settings
);
export const getHome = cache(async (): Promise<HomeDTO> =>
  db ? dbHome() : demo.home
);
export const getGoats = cache(async (): Promise<GoatDTO[]> => (db ? dbGoats() : demo.goats));
export const getBreeds = cache(async (): Promise<BreedDTO[]> => (db ? dbBreeds() : demo.breeds));
export const getBreed = cache(async (slug: string) => (db ? dbBreed(slug) : demo.breeds.find((b) => b.slug === slug) ?? null));
export const getServices = cache(async (): Promise<ServiceDTO[]> => (db ? dbServices() : demo.services));
export const getService = cache(async (slug: string) => (db ? dbService(slug) : demo.services.find((s) => s.slug === slug) ?? null));
export const getPages = cache(async (): Promise<PageDTO[]> => (db ? dbPages() : demo.pages));
export const getPage = cache(async (slug: string) => (db ? dbPage(slug) : demo.pages.find((p) => p.slug === slug) ?? null));
export const getGallery = cache(async (): Promise<GalleryDTO[]> =>
  (db ? await dbGallery() : demo.gallery).filter((g) => g.media || g.youtubeUrl)
);

export const isPreviewMode = () => !db;

/** Old URL → new URL, recorded when a published slug changes. */
export async function getRedirect(path: string) {
  if (!db) return null;
  await connectDB();
  const { Redirect } = await import("@/models");
  const r = await Redirect.findOne({ from: path }).lean();
  return r?.to ?? null;
}
