import { adminRoute, ok, readJson, ApiError } from "@/lib/api";
import { signUpload } from "@/lib/storage";

export const POST = adminRoute(async (req) => {
  const { resourceType } = (await readJson(req)) as { resourceType?: string };
  if (resourceType !== "image" && resourceType !== "video") throw new ApiError(400, "Unsupported file type.");
  return ok(signUpload(resourceType));
});
