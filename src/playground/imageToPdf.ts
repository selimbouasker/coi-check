import { PDFDocument } from "pdf-lib";

const LETTER = { width: 612, height: 792 };

/** Wraps a page image in a PDF without any text, as a scanner does. */
export async function imageToPdf(jpeg: Uint8Array): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([LETTER.width, LETTER.height]);
  page.drawImage(await pdf.embedJpg(jpeg), LETTER);
  return pdf.save();
}
