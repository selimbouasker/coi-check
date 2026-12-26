import { describe, expect, it } from "vitest";
import { MAX_PAGES, MAX_UPLOAD_BYTES } from "@/certificate/limits";
import { readPageImages } from "./readPageImages";

function jpeg(size = 10): File {
  const bytes = new Uint8Array(size);
  bytes.set([0xff, 0xd8, 0xff]);
  return new File([bytes], "page.jpg");
}

describe("readPageImages", () => {
  it("accepts pages within the limits, in order", async () => {
    const images = await readPageImages([jpeg(10), jpeg(20)]);
    expect(images.map((image) => image.length)).toEqual([10, 20]);
  });

  it("refuses an empty upload", async () => {
    await expect(readPageImages([])).rejects.toThrow("Choose a PDF");
  });

  it("refuses too many pages", async () => {
    await expect(readPageImages(Array.from({ length: MAX_PAGES + 1 }, () => jpeg()))).rejects.toThrow("limit");
  });

  it("refuses pages that are too heavy together", async () => {
    const half = MAX_UPLOAD_BYTES / 2 + 1;
    await expect(readPageImages([jpeg(half), jpeg(half)])).rejects.toThrow("too heavy");
  });

  it("refuses a file that is not a JPEG", async () => {
    await expect(readPageImages([new File(["%PDF-1.7"], "page.jpg")])).rejects.toThrow("could not be read");
  });
});
