import "server-only";
import mongoose, { Types } from "mongoose";
import { resources, singletons } from "./resources";
import { GalleryItem } from "@/models";

/** Where is this media file used? Returns a human-readable list for the delete confirmation. */
export async function findMediaUsage(mediaId: string) {
  const id = new Types.ObjectId(mediaId);
  const usage: string[] = [];
  for (const [key, def] of Object.entries(resources)) {
    const or = [...def.mediaSingle, ...def.mediaMulti].map((f) => ({ [f]: id }));
    if (!or.length) continue;
    const n = await def.model.countDocuments({ $or: or });
    if (n) usage.push(`${n} ${key === "gallery" ? "gallery item" : key.replace(/s$/, "")}${n > 1 ? "s" : ""}`);
  }
  for (const [key, def] of Object.entries(singletons)) {
    const n = await def.model.countDocuments({ $or: def.mediaSingle.map((f) => ({ [f]: id })) });
    if (n) usage.push(key === "home" ? "home page" : "site settings");
  }
  return usage;
}

/** Remove every reference to a media file so the public site never shows a broken image. */
export async function removeMediaReferences(mediaId: string) {
  const id = new Types.ObjectId(mediaId);
  // A gallery item is just a wrapper around one file, so it goes with the file.
  await GalleryItem.deleteMany({ media: id, youtubeUrl: mongoose.trusted({ $in: ["", null] }) });
  await GalleryItem.updateMany({ media: id }, { $set: { media: null } });
  for (const def of [...Object.values(resources), ...Object.values(singletons)]) {
    const singles = def.mediaSingle;
    const multis = "mediaMulti" in def ? (def as { mediaMulti: string[] }).mediaMulti : [];
    for (const f of singles) await def.model.updateMany({ [f]: id }, { $set: { [f]: null } });
    for (const f of multis) await def.model.updateMany({ [f]: id }, { $pull: { [f]: id } });
  }
}
