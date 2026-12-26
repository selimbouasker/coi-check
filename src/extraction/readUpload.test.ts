import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { MAX_FILE_BYTES, readUpload } from "./readUpload";

async function pdfWithPages(count: number): Promise<File> {
  const pdf = await PDFDocument.create();
  for (let i = 0; i < count; i++) pdf.addPage();
  return new File([new Uint8Array(await pdf.save())], "certificate.pdf");
}

describe("readUpload", () => {
  it("accepts a PDF within the limits", async () => {
    expect((await readUpload(await pdfWithPages(10))).length).toBeGreaterThan(0);
  });

  it("refuses a PDF with too many pages", async () => {
    await expect(readUpload(await pdfWithPages(11))).rejects.toThrow("11 pages");
  });

  it("refuses a file that is not a PDF", async () => {
    await expect(readUpload(new File(["hello"], "fake.pdf"))).rejects.toThrow("not a readable PDF");
  });

  it("refuses a file that is too large", async () => {
    await expect(readUpload(new File([new Uint8Array(MAX_FILE_BYTES + 1)], "big.pdf"))).rejects.toThrow("4 MB");
  });

  it("refuses a missing file", async () => {
    await expect(readUpload(null)).rejects.toThrow("Choose a PDF");
  });
});
