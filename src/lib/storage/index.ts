import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { ApiError } from "../api";
import { IMAGE_FORMATS, VIDEO_FORMATS, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES } from "./limits";

/**
 * Storage provider: Cloudinary.
 * Files go straight from the admin's browser to Cloudinary using a short-lived signature
 * (so large videos never pass through Vercel's request-size limit). The server then verifies
 * Cloudinary's response signature before registering the file in MongoDB.
 * To switch provider later, re-implement these four functions.
 */

function config() {
  const { CLOUDINARY_CLOUD_NAME: cloud_name, CLOUDINARY_API_KEY: api_key, CLOUDINARY_API_SECRET: api_secret } = process.env;
  if (!cloud_name || !api_key || !api_secret) {
    throw new ApiError(503, "Media storage is not configured. Add the CLOUDINARY_* variables to your environment.");
  }
  cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
  return { cloud_name, api_key, api_secret };
}

export function isStorageConfigured() {
  return Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

export function signUpload(resourceType: "image" | "video") {
  const { cloud_name, api_key, api_secret } = config();
  const timestamp = Math.round(Date.now() / 1000);
  const folder = process.env.CLOUDINARY_FOLDER || "al-irha";
  const allowed_formats = (resourceType === "image" ? IMAGE_FORMATS : VIDEO_FORMATS).join(",");
  const params = { timestamp, folder, allowed_formats };
  const signature = cloudinary.utils.api_sign_request(params, api_secret);
  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloud_name}/${resourceType}/upload`,
    fields: { api_key, timestamp: String(timestamp), folder, allowed_formats, signature },
  };
}

export type UploadResult = {
  public_id: string;
  version: number | string;
  signature: string;
  secure_url: string;
  resource_type: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  duration?: number;
  original_filename?: string;
};

/** Confirms the upload result really came from Cloudinary for our account, and enforces size limits. */
export async function verifyUpload(r: UploadResult) {
  const { api_secret } = config();
  const expected = cloudinary.utils.api_sign_request({ public_id: r.public_id, version: r.version }, api_secret);
  if (expected !== r.signature) throw new ApiError(400, "Upload could not be verified.");
  const kind = r.resource_type === "video" ? "video" : "image";
  const max = kind === "video" ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if ((r.bytes ?? 0) > max) {
    await deleteFile(r.public_id, kind);
    throw new ApiError(400, `File is too large. Maximum ${kind} size is ${Math.round(max / 1024 / 1024)} MB.`);
  }
  return kind as "image" | "video";
}

export async function deleteFile(publicId: string, resourceType: "image" | "video") {
  config();
  const res = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
  if (res.result !== "ok" && res.result !== "not found") {
    throw new ApiError(502, "The file could not be deleted from storage. Please try again.");
  }
}
