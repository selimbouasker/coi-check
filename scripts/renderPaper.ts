import { fileURLToPath } from "node:url";
import { type Canvas, createCanvas } from "@napi-rs/canvas";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { type PaperLook, wearPaper } from "@/playground/wearPaper";

const FONTS = fileURLToPath(new URL("../node_modules/pdfjs-dist/standard_fonts/", import.meta.url));

/** Node canvases behave like browser ones, but their types differ. */
const createNodeCanvas = (width: number, height: number) =>
  createCanvas(width, height) as unknown as HTMLCanvasElement;

/** Renders the first page of a PDF with its longest side at `size` pixels, then ages it. */
export async function renderPaper(pdf: Uint8Array, look: PaperLook, size: number): Promise<HTMLCanvasElement> {
  const loading = getDocument({ data: pdf.slice(), standardFontDataUrl: FONTS, verbosity: 0 });
  const page = await (await loading.promise).getPage(1);
  const original = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: size / Math.max(original.width, original.height) });
  const canvas = createNodeCanvas(Math.round(viewport.width), Math.round(viewport.height));
  await page.render({ canvas, viewport }).promise;
  await loading.destroy();
  return look === "clean" ? canvas : wearPaper(canvas, look, createNodeCanvas);
}

export function encode(canvas: HTMLCanvasElement, format: "jpeg" | "png"): Buffer {
  const nodeCanvas = canvas as unknown as Canvas;
  return format === "jpeg" ? nodeCanvas.toBuffer("image/jpeg", 80) : nodeCanvas.toBuffer("image/png");
}
