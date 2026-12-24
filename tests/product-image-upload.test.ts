import { describe, expect, test } from "bun:test";
import { MAX_PRODUCT_IMAGE_BYTES, validateProductImage } from "../src/lib/product-image-upload";

describe("original product image uploads", () => {
  test("accepts original raster images without transformation", () => {
    expect(validateProductImage("image/png", MAX_PRODUCT_IMAGE_BYTES)).toBe("png");
    expect(validateProductImage("image/jpeg", 1)).toBe("jpg");
    expect(validateProductImage("image/webp", 100)).toBe("webp");
    expect(validateProductImage("image/gif", 100)).toBe("gif");
    expect(validateProductImage("image/avif", 100)).toBe("avif");
  });
  test("rejects oversized originals rather than reducing quality", () => {
    expect(() => validateProductImage("image/png", MAX_PRODUCT_IMAGE_BYTES + 1)).toThrow("never resized or compressed");
  });
  test("rejects empty files and executable image formats", () => {
    expect(() => validateProductImage("image/png", 0)).toThrow();
    expect(() => validateProductImage("image/svg+xml", 100)).toThrow();
    expect(() => validateProductImage("text/html", 100)).toThrow();
  });
});