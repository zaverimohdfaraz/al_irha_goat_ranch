import { revalidatePath } from "next/cache";

/** Any CMS change can affect the navbar/footer, so refresh the whole public site. */
export function refreshSite() {
  revalidatePath("/", "layout");
}
