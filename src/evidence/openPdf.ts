import type { PDFPageProxy } from "pdfjs-dist";
import type { TextItem } from "./locateQuote";
import { readTextItems } from "./readTextItems";

const RENDER_SCALE = 2;

/** One page ready to display. `items` is empty when the page is a scan. */
export type PdfPage = { imageUrl: string; aspectRatio: number; items: TextItem[] };

/** Runs in the browser: turns each page into an image and reads its text. */
export async function openPdf(file: Blob): Promise<PdfPage[]> {
  // Loaded on demand because pdf.js needs browser APIs that do not exist on the server.
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const loading = pdfjs.getDocument({ data: await file.arrayBuffer() });
  const pdf = await loading.promise;
  const pages: PdfPage[] = [];
  for (let number = 1; number <= pdf.numPages; number++) {
    pages.push(await readPage(await pdf.getPage(number)));
  }
  await loading.destroy();
  return pages;
}

async function readPage(page: PDFPageProxy): Promise<PdfPage> {
  const viewport = page.getViewport({ scale: RENDER_SCALE });
  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({ canvas, viewport }).promise;
  return {
    imageUrl: canvas.toDataURL("image/png"),
    aspectRatio: viewport.width / viewport.height,
    items: await readTextItems(page),
  };
}
