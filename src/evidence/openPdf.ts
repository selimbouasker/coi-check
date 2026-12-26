import type { PDFPageProxy } from "pdfjs-dist";
import { MAX_PAGES, MAX_PDF_BYTES } from "@/certificate/limits";
import type { TextItem } from "./locateQuote";
import { readTextItems } from "./readTextItems";

/** Largest page image that Claude reads without shrinking it. Above this, the areas it returns would be off. */
const MAX_IMAGE_SIDE = 1980;
const MAX_IMAGE_PIXELS = 3_400_000;
const JPEG_QUALITY = 0.8;

/** One page as an image, the only thing sent to the AI. `items` is empty when the page is a scan. */
export type PdfPage = { image: Blob; imageUrl: string; width: number; height: number; items: TextItem[] };

/** Thrown when the PDF cannot be used. The message is shown to the user. */
export class PdfError extends Error {}

/** Runs in the browser: turns each page into an image and reads the position of its text. */
export async function openPdf(file: Blob): Promise<PdfPage[]> {
  if (file.size > MAX_PDF_BYTES) throw new PdfError("This file is over 20 MB. Try a smaller PDF.");

  // Loaded on demand because pdf.js needs browser APIs that do not exist on the server.
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const loading = pdfjs.getDocument({ data: await file.arrayBuffer() });
  try {
    const pdf = await loading.promise.catch(() => {
      throw new PdfError("This PDF cannot be opened. It may be damaged or password protected.");
    });
    if (pdf.numPages > MAX_PAGES) {
      throw new PdfError(`This PDF has ${pdf.numPages} pages. The limit is ${MAX_PAGES}: keep the certificate pages.`);
    }
    const pages: PdfPage[] = [];
    for (let number = 1; number <= pdf.numPages; number++) {
      pages.push(await readPage(await pdf.getPage(number)));
    }
    return pages;
  } finally {
    await loading.destroy();
  }
}

async function readPage(page: PDFPageProxy): Promise<PdfPage> {
  const original = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: imageScale(original.width, original.height) });
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  await page.render({ canvas, viewport }).promise;

  const image = await toJpeg(canvas);
  return {
    image,
    imageUrl: URL.createObjectURL(image),
    width: canvas.width,
    height: canvas.height,
    items: await readTextItems(page),
  };
}

function imageScale(width: number, height: number): number {
  return Math.min(MAX_IMAGE_SIDE / Math.max(width, height), Math.sqrt(MAX_IMAGE_PIXELS / (width * height)));
}

export function toJpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new PdfError("This PDF cannot be displayed."))),
      "image/jpeg",
      JPEG_QUALITY,
    );
  });
}
