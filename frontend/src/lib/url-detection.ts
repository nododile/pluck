import type { Platform } from "@/types";

/**
 * Recognize TikTok links.
 *
 * Pluck is TikTok-only for now. The moment a recognized link lands in the
 * input, DownloadCard starts extracting and downloading it.
 */

const TIKTOK_PATTERN =
  /^(https?:\/\/)?(www\.)?(vm\.|vt\.|m\.)?tiktok\.com\//i;

export function detectPlatform(input: string): Platform {
  return TIKTOK_PATTERN.test(input.trim()) ? "tiktok" : "unknown";
}

/** True when the string looks like a TikTok link we can handle. */
export function isTikTokUrl(input: string): boolean {
  return detectPlatform(input) === "tiktok";
}

/**
 * Light validation that the string is a parseable http(s) URL. We don't
 * call new URL() in the hot path; this regex is enough for input changes.
 */
export function isHttpUrl(input: string): boolean {
  return /^https?:\/\/\S+$/i.test(input.trim());
}
