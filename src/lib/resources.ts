import "server-only";
import type { Model } from "mongoose";
import { Goat, Breed, Service, Page, GalleryItem, HomepageContent, SiteSettings } from "@/models";
import type { ResourceKey, SingletonKey } from "./schemas";

type ResourceDef = {
  publicPath?: (slug: string) => string; // used for redirects when a published slug changes
  model: Model<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  populate: { path: string; select?: string }[];
  sort: Record<string, 1 | -1>;
  slugFrom?: string; // field used to auto-generate the slug
  search: string[];
  mediaSingle: string[];
  mediaMulti: string[];
};

const MEDIA_SELECT = "url resourceType alt fileName width height provider";

export const resources: Record<ResourceKey, ResourceDef> = {
  goats: {
    model: Goat,
    populate: [{ path: "images", select: MEDIA_SELECT }, { path: "video", select: MEDIA_SELECT }, { path: "breed", select: "name slug" }],
    sort: { displayOrder: 1, createdAt: -1 },
    search: ["tag", "name", "notes"],
    mediaSingle: ["video"],
    mediaMulti: ["images"],
  },
  breeds: {
    model: Breed,
    populate: [{ path: "image", select: MEDIA_SELECT }, { path: "gallery", select: MEDIA_SELECT }, { path: "ogImage", select: MEDIA_SELECT }],
    sort: { displayOrder: 1, name: 1 },
    slugFrom: "name",
    publicPath: (s) => `/breeds/${s}`,
    search: ["name", "shortDescription"],
    mediaSingle: ["image", "ogImage"],
    mediaMulti: ["gallery"],
  },
  services: {
    model: Service,
    populate: [{ path: "image", select: MEDIA_SELECT }, { path: "gallery", select: MEDIA_SELECT }, { path: "ogImage", select: MEDIA_SELECT }],
    sort: { displayOrder: 1, title: 1 },
    slugFrom: "title",
    publicPath: (s) => (s === "palai" || s === "breeding" ? `/${s}` : `/services/${s}`),
    search: ["title", "shortDescription"],
    mediaSingle: ["image", "ogImage"],
    mediaMulti: ["gallery"],
  },
  pages: {
    model: Page,
    populate: [
      { path: "coverImage", select: MEDIA_SELECT },
      { path: "images", select: MEDIA_SELECT },
      { path: "videos", select: MEDIA_SELECT },
      { path: "ogImage", select: MEDIA_SELECT },
    ],
    sort: { displayOrder: 1, title: 1 },
    slugFrom: "title",
    publicPath: (s) => `/${s}`,
    search: ["title", "shortDescription"],
    mediaSingle: ["coverImage", "ogImage"],
    mediaMulti: ["images", "videos"],
  },
  gallery: {
    model: GalleryItem,
    populate: [{ path: "media", select: MEDIA_SELECT }],
    sort: { displayOrder: 1, createdAt: -1 },
    search: ["caption", "category"],
    mediaSingle: ["media"],
    mediaMulti: [],
  },
};

export const singletons: Record<SingletonKey, { model: Model<any>; key: string; populate: { path: string; select?: string }[]; mediaSingle: string[] }> = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  home: {
    model: HomepageContent,
    key: "home",
    populate: [{ path: "heroImage", select: MEDIA_SELECT }, { path: "heroVideo", select: MEDIA_SELECT }],
    mediaSingle: ["heroImage", "heroVideo"],
  },
  settings: {
    model: SiteSettings,
    key: "site",
    populate: [
      { path: "logoLight", select: MEDIA_SELECT },
      { path: "logoDark", select: MEDIA_SELECT },
      { path: "ogImage", select: MEDIA_SELECT },
    ],
    mediaSingle: ["logoLight", "logoDark", "ogImage"],
  },
};

export function isResource(key: string): key is ResourceKey {
  return key in resources;
}
export function isSingleton(key: string): key is SingletonKey {
  return key in singletons;
}
