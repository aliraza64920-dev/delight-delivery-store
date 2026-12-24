export const PRODUCT_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
  "image/gif": "gif", "image/avif": "avif",
};
export const MAX_PRODUCT_IMAGE_BYTES = 50 * 1024 * 1024;

export function validateProductImage(type: string, size: number): string {
  const extension = PRODUCT_IMAGE_TYPES[type];
  if (!extension) throw new Error("Choose a JPEG, PNG, WebP, GIF or AVIF image.");
  if (!Number.isInteger(size) || size <= 0 || size > MAX_PRODUCT_IMAGE_BYTES)
    throw new Error("Each image must be between 1 byte and 50 MB. Files are never resized or compressed.");
  return extension;
}