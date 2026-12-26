import { useEffect, useRef } from "react";
import type { Box, TextItem } from "@/evidence/locateQuote";
import type { PdfPage } from "@/evidence/openPdf";
import { revealDelay } from "./CheckList";
import type { LocatedCheck } from "./Review";
import { STATUS_STYLES } from "./status";

type Props = { pages: PdfPage[]; checks: LocatedCheck[]; isReading: boolean; selectedId: string | null };

export function DocumentViewer({ pages, checks, isReading, selectedId }: Props) {
  return (
    <div className="max-h-[calc(100vh-3rem)] space-y-4 overflow-auto border border-line bg-white">
      {pages.map((page, index) => (
        <div key={page.imageUrl} className="relative overflow-hidden">
          <img src={page.imageUrl} alt={`Certificate, page ${index + 1}`} className="w-full" />
          {isReading && <ScanEffect items={page.items} />}
          {checks.map(
            (check, order) =>
              check.box &&
              check.evidence?.page === index + 1 && (
                <Highlight key={check.id} check={check} delay={revealDelay(order)} isSelected={check.id === selectedId} />
              ),
          )}
        </div>
      ))}
    </div>
  );
}

const SCAN_SECONDS = 2.4;

/** A beam goes down the page and lights up each word it crosses. */
function ScanEffect({ items }: { items: TextItem[] }) {
  return (
    <div aria-hidden="true">
      {items.map((item) => (
        <div
          key={`${item.x} ${item.y} ${item.text}`}
          className="absolute animate-scan bg-green/40 opacity-0"
          style={{ ...toStyle(item), animationDelay: `${item.y * SCAN_SECONDS}s` }}
        />
      ))}
      <div className="absolute inset-x-0 h-20 -translate-y-full animate-beam border-b-2 border-green bg-linear-to-b from-transparent to-green/25" />
    </div>
  );
}

type HighlightProps = { check: LocatedCheck; delay: string; isSelected: boolean };

function Highlight({ check, delay, isSelected }: HighlightProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isSelected) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [isSelected]);

  if (!check.box) return null;
  return (
    <div
      ref={ref}
      className={`absolute animate-mark outline-offset-2 ${STATUS_STYLES[check.status].mark} ${isSelected ? "outline-2" : ""}`}
      style={{ ...toStyle(check.box), animationDelay: delay }}
    />
  );
}

function toStyle({ x, y, width, height }: Box) {
  return { left: percent(x), top: percent(y), width: percent(width), height: percent(height) };
}

function percent(fraction: number): string {
  return `${fraction * 100}%`;
}
