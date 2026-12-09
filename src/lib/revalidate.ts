import { revalidatePath, revalidateTag } from "next/cache";

/** Cache tag on every public database read (see lib/queries.ts). */
export const SITE_TAG = "site";

/** Any CMS change can affect the navbar/footer, so refresh the whole public site and its cached data. */
export function refreshSite() {
  revalidateTag(SITE_TAG);
  revalidatePath("/", "layout");
}
