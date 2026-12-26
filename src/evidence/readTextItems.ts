import type { PDFPageProxy } from "pdfjs-dist";
import type { TextItem } from "./locateQuote";

/** Share of the text height that sits below the baseline, as in the tail of a "g". */
const DESCENDER = 0.2;

/** Reads the text of a page with its position, including text typed into form fields. */
export async function readTextItems(page: PDFPageProxy): Promise<TextItem[]> {
  const [content, annotations] = await Promise.all([page.getTextContent(), page.getAnnotations()]);

  const printed = content.items.flatMap((item) => {
    if (!("str" in item) || !item.str.trim()) return [];
    const [left, baseline] = [item.transform[4], item.transform[5]];
    const bottom = baseline - item.height * DESCENDER;
    return [toTextItem(page, item.str, [left, bottom, left + item.width, bottom + item.height])];
  });
  const typed = annotations.flatMap((annotation) =>
    typeof annotation.fieldValue === "string" && annotation.fieldValue.trim()
      ? [toTextItem(page, annotation.fieldValue, annotation.rect)]
      : [],
  );
  return [...printed, ...typed];
}

/** Converts a PDF rectangle (points, origin at the bottom left) to fractions of the page. */
function toTextItem(page: PDFPageProxy, text: string, rectangle: number[]): TextItem {
  const viewport = page.getViewport({ scale: 1 });
  const [left = 0, bottom = 0, right = 0, top = 0] = rectangle;
  const [x1 = 0, y1 = 0] = viewport.convertToViewportPoint(left, bottom);
  const [x2 = 0, y2 = 0] = viewport.convertToViewportPoint(right, top);
  return {
    text,
    x: Math.min(x1, x2) / viewport.width,
    y: Math.min(y1, y2) / viewport.height,
    width: Math.abs(x2 - x1) / viewport.width,
    height: Math.abs(y2 - y1) / viewport.height,
  };
}
