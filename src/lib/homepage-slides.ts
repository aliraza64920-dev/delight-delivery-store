import { z } from "zod";

export const SLIDE_IMAGE_PREFIX = "homepage-slides/";
export const SLIDE_IMAGE_BASE = "https://playtown.pk/api/public/img/";
export const slideImageUrl = (path: string) => `${SLIDE_IMAGE_BASE}${path}`;
export const isSlideImagePath = (path: string) => /^homepage-slides\/[0-9a-f-]{36}\.(jpg|png|webp|gif|avif)$/.test(path);

export function safeSlideLink(value: string): boolean {
  if (/[\s\\\u0000-\u001f\u007f]/.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}
export function safeSlideImage(value: string): boolean {
  if (/^\/__l5e\/assets-v1\/[0-9a-f-]{36}\/[\w.-]+$/.test(value)) return true;
  return value.startsWith(SLIDE_IMAGE_BASE) && isSlideImagePath(value.slice(SLIDE_IMAGE_BASE.length));
}
export const homepageSlideInput = z.object({
  image_url: z.string().trim().max(2048).refine(safeSlideImage, "Upload a banner image or keep an existing slide image."),
  heading: z.string().trim().min(1).max(200),
  subtitle: z.string().trim().max(2000),
  button_text: z.string().trim().min(1).max(100),
  button_url: z.string().trim().min(1).max(2048).refine(safeSlideLink, "Use a website path starting with / or an https:// URL."),
  enabled: z.boolean(),
  display_order: z.number().int().min(1).max(10000),
});
export type HomepageSlide = z.infer<typeof homepageSlideInput> & { id: string };
export function enabledSlides(slides: HomepageSlide[]): HomepageSlide[] {
  return slides.filter((slide) => slide.enabled).sort((a, b) => a.display_order - b.display_order || a.id.localeCompare(b.id));
}
export function slideIndex(progress: number, count: number): number {
  return count ? Math.min(count - 1, Math.floor(Math.max(0, Math.min(1, progress)) * count)) : 0;
}
