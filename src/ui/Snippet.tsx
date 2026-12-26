import type { Box } from "@/evidence/locateQuote";
import type { PdfPage } from "@/evidence/openPdf";

const MARGIN = 0.006;

/** Crops the page image around a box, so the user sees the original print. */
export function Snippet({ page, box }: { page: PdfPage; box: Box }) {
  const width = box.width + 2 * MARGIN;
  const height = box.height + 2 * MARGIN;
  const x = box.x - MARGIN;
  const y = box.y - MARGIN;

  return (
    <span
      role="img"
      aria-label="Extract from the certificate"
      className="mt-2 block max-w-full border border-line bg-white bg-no-repeat"
      style={{
        // Enlarged compared with the page, so that small print stays readable.
        width: `${Math.min(100, Math.max(55, width * 160))}%`,
        aspectRatio: (width / height) * (page.width / page.height),
        backgroundImage: `url(${page.imageUrl})`,
        backgroundSize: `${100 / width}% ${100 / height}%`,
        backgroundPosition: `${(x / (1 - width)) * 100}% ${(y / (1 - height)) * 100}%`,
      }}
    />
  );
}
