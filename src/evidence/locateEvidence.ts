import type { Evidence } from "@/certificate/schema";
import { type Box, locateQuote } from "./locateQuote";
import type { PdfPage } from "./openPdf";

/**
 * Finds where a value is printed. The PDF text is exact, so it is used whenever the page has some.
 * A scan has none: we then rely on the area given by the AI.
 */
export function locateEvidence(
  evidence: Evidence,
  page: Pick<PdfPage, "items" | "width" | "height">,
): Box | null {
  if (page.items.length > 0) return locateQuote(evidence.quote, page.items);

  const { left, top, right, bottom } = evidence.area;
  const isOnPage = left >= 0 && top >= 0 && right <= page.width && bottom <= page.height;
  if (!isOnPage || right <= left || bottom <= top) return null;
  return {
    x: left / page.width,
    y: top / page.height,
    width: (right - left) / page.width,
    height: (bottom - top) / page.height,
  };
}
