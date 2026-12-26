import type { PdfPage } from "@/evidence/openPdf";
import type { LocatedCheck } from "./Review";
import { Snippet } from "./Snippet";
import { STATUS_STYLES } from "./status";

type Props = {
  checks: LocatedCheck[];
  pages: PdfPage[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function CheckList({ checks, pages, selectedId, onSelect }: Props) {
  const coverages = [...new Set(checks.map((check) => check.coverage))];

  return (
    <div className="mt-6 space-y-5">
      {coverages.map((coverage) => (
        <section key={coverage}>
          <h2 className="font-semibold">{coverage}</h2>
          <ul className="mt-2 divide-y divide-line border border-line">
            {checks
              .filter((check) => check.coverage === coverage)
              .map((check) => (
                <li key={check.id} className="animate-reveal" style={{ animationDelay: revealDelay(checks.indexOf(check)) }}>
                  <CheckRow
                    check={check}
                    page={pages[(check.evidence?.page ?? 0) - 1]}
                    isSelected={check.id === selectedId}
                    onSelect={() => onSelect(check.id)}
                  />
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Results and highlights appear one after the other, at the same pace. */
export function revealDelay(index: number): string {
  return `${index * 140}ms`;
}

type CheckRowProps = { check: LocatedCheck; page?: PdfPage; isSelected: boolean; onSelect: () => void };

function CheckRow({ check, page, isSelected, onSelect }: CheckRowProps) {
  const style = STATUS_STYLES[check.status];
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      className={`block w-full cursor-pointer px-4 py-3 text-left transition-colors hover:bg-mist ${isSelected ? "bg-mist" : ""}`}
    >
      <span className="flex items-baseline justify-between gap-4">
        <span className="font-medium">{check.label}</span>
        <span className={`shrink-0 text-sm font-medium ${style.text}`}>
          <span aria-hidden="true">{style.icon} </span>
          {style.label}
        </span>
      </span>
      <span className="mt-0.5 flex flex-wrap justify-between gap-x-4 text-sm text-muted">
        <span>{check.found}</span>
        <span>{check.required}</span>
      </span>
      {check.box && page && <Snippet page={page} box={check.box} />}
      {check.evidence && !check.box && (
        <span className="mt-1.5 block text-sm text-expiring">
          Source not located. Check page {check.evidence.page} by eye.
        </span>
      )}
    </button>
  );
}
