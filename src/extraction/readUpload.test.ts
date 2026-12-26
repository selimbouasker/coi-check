import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { MAX_FILE_BYTES, readUpload } from "./readUpload";

describe("readUpload", () => {
  it("accepts a PDF within the size limit", async () => {
    const sample = await readFile("public/samples/compliant.pdf");
    expect(await readUpload(new File([sample], "certificate.pdf"))).toHaveLength(sample.length);
  });

  it("refuses a file that is not a PDF", async () => {
    await expect(readUpload(new File(["hello"], "fake.pdf"))).rejects.toThrow("not a PDF");
  });

  it("refuses a file that is too large", async () => {
    await expect(readUpload(new File([new Uint8Array(MAX_FILE_BYTES + 1)], "big.pdf"))).rejects.toThrow("4 MB");
  });

  it("refuses a missing file", async () => {
    await expect(readUpload(null)).rejects.toThrow("Choose a PDF");
  });
});
