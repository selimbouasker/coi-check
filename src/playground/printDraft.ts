import { openPdf, PdfError, toJpeg } from "@/evidence/openPdf";
import { type Draft, toPaperCertificate } from "./draft";
import { drawCertificate } from "./drawCertificate";
import { imageToPdf } from "./imageToPdf";
import { wearPaper } from "./wearPaper";

/** Runs in the browser: prints the visitor's certificate as a PDF, clean or worn. */
export async function printDraft(draft: Draft): Promise<Blob> {
  const clean = toPdfBlob(await drawCertificate(toPaperCertificate(draft)));
  if (draft.look === "clean") return clean;

  const worn = wearPaper(await drawFirstPage(clean), draft.look, createCanvas);
  const jpeg = new Uint8Array(await (await toJpeg(worn)).arrayBuffer());
  return toPdfBlob(await imageToPdf(jpeg));
}

async function drawFirstPage(pdf: Blob): Promise<HTMLCanvasElement> {
  const [page] = await openPdf(pdf);
  if (!page) throw new PdfError("This certificate cannot be drawn.");
  const canvas = createCanvas(page.width, page.height);
  canvas.getContext("2d")?.drawImage(await createImageBitmap(page.image), 0, 0);
  URL.revokeObjectURL(page.imageUrl);
  return canvas;
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  return Object.assign(document.createElement("canvas"), { width, height });
}

function toPdfBlob(bytes: Uint8Array): Blob {
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
