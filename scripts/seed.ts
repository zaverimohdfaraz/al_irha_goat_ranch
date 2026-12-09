/**
 * Loads the initial Al Irha content into MongoDB.
 *   npm run seed            → adds anything missing (safe to run again)
 *   npm run seed -- --force → overwrites Homepage + Site settings with the defaults
 * Also creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD if no admin exists.
 */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db";
import { Admin, Breed, GalleryItem, Goat, HomepageContent, Media, Page, Service, SiteSettings } from "../src/models";
import * as seed from "../src/lib/seed-data";

const force = process.argv.includes("--force");

async function main() {
  await connectDB();
  console.log("Connected to MongoDB");

  // Media (bundled photos/clips → static media records)
  const ids = new Map<string, mongoose.Types.ObjectId>();
  for (const m of seed.SEED_MEDIA) {
    let doc = await Media.findOne({ url: m.url });
    if (!doc) {
      doc = await Media.create({
        url: m.url,
        provider: "static",
        resourceType: m.resourceType ?? "image",
        fileName: m.url.split("/").pop(),
        mimeType: m.resourceType === "video" ? "video/mp4" : m.url.endsWith(".png") ? "image/png" : "image/jpeg",
        format: m.url.split(".").pop(),
        width: m.width,
        height: m.height,
        alt: m.alt,
        folder: m.folder,
      });
    }
    ids.set(m.key, doc._id);
  }
  const one = (k: string | null | undefined) => (k ? ids.get(k) ?? null : null);
  const many = (ks: string[]) => ks.map((k) => ids.get(k)).filter((id): id is mongoose.Types.ObjectId => !!id);
  console.log(`Media: ${ids.size} files`);

  // Singletons
  const settingsData = { ...seed.SEED_SETTINGS, siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "", logoLight: one(seed.SEED_SETTINGS.logoLight), logoDark: one(seed.SEED_SETTINGS.logoDark), ogImage: one(seed.SEED_SETTINGS.ogImage) };
  const homeData = { ...seed.SEED_HOME, heroImage: one(seed.SEED_HOME.heroImage), heroVideo: null };
  if (force || !(await SiteSettings.exists({ key: "site" }))) await SiteSettings.findOneAndUpdate({ key: "site" }, { $set: { ...settingsData, key: "site" } }, { upsert: true });
  if (force || !(await HomepageContent.exists({ key: "home" }))) await HomepageContent.findOneAndUpdate({ key: "home" }, { $set: { ...homeData, key: "home" } }, { upsert: true });
  console.log("Settings & homepage ready");

  // Collections (skip items whose slug already exists)
  for (const b of seed.SEED_BREEDS) if (!(await Breed.exists({ slug: b.slug }))) await Breed.create({ ...b, image: one(b.image), gallery: many(b.gallery) });
  for (const s of seed.SEED_SERVICES) if (!(await Service.exists({ slug: s.slug }))) await Service.create({ ...s, image: one(s.image), gallery: many(s.gallery) });
  for (const p of seed.SEED_PAGES) if (!(await Page.exists({ slug: p.slug }))) await Page.create({ ...p, coverImage: one(p.coverImage), images: many(p.images), videos: many(p.videos) });
  if ((await Goat.countDocuments()) === 0) {
    for (const g of seed.SEED_GOATS) {
      const breed = g.breed ? await Breed.findOne({ slug: g.breed }).select("_id") : null;
      await Goat.create({ ...g, breed: breed?._id ?? null, images: many(g.images), video: one(g.video) });
    }
  }
  if ((await GalleryItem.countDocuments()) === 0) {
    for (const g of seed.SEED_GALLERY) await GalleryItem.create({ ...g, media: one(g.media) });
  }
  console.log("Breeds, services, pages, goats and gallery ready");

  // First admin
  if ((await Admin.countDocuments()) === 0) {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password || password.length < 10) {
      console.warn("No admin created: set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) and run `npm run create-admin`.");
    } else {
      await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12), name: "Owner", role: "owner" });
      console.log(`Admin created: ${email} — remove ADMIN_PASSWORD from your env file now.`);
    }
  }
  await mongoose.disconnect();
  console.log("Done.");
}

main().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
