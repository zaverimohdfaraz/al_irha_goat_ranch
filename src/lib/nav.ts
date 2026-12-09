import "server-only";
import { getBreeds, getGallery, getPages, getServices } from "./queries";
import type { NavLink } from "./types";

/** Navbar + footer links, derived from what is actually published in the CMS. */
export async function getNavigation() {
  const [pages, services, breeds, gallery] = await Promise.all([getPages(), getServices(), getBreeds(), getGallery()]);
  const has = (slug: string) => services.some((s) => s.slug === slug);
  const about = pages.find((p) => p.slug === "about-us" || p.slug === "about");

  const main: NavLink[] = [
    { href: "/", label: "Home" },
    ...(about ? [{ href: `/${about.slug}`, label: "About Us" }] : []),
    ...(has("palai") ? [{ href: "/palai", label: "Palai" }] : []),
    ...(has("breeding") ? [{ href: "/breeding", label: "Breeding" }] : []),
    ...(breeds.length ? [{ href: "/breeds", label: "Breeds" }] : []),
    ...(gallery.length ? [{ href: "/gallery", label: "Gallery" }] : []),
    ...pages.filter((p) => p.showInNav && p !== about).map((p) => ({ href: `/${p.slug}`, label: p.title })),
    { href: "/contact", label: "Contact" },
  ];

  const more: NavLink[] = [
    ...services.filter((s) => s.slug !== "palai" && s.slug !== "breeding").map((s) => ({ href: `/services/${s.slug}`, label: s.title })),
    ...pages.filter((p) => p.showInFooter && !p.showInNav && p !== about).map((p) => ({ href: `/${p.slug}`, label: p.title })),
  ];
  return { main, more };
}
