import { useMemo, useState } from "react";
import type { Certificate } from "@/certificate/schema";
import { draftEmail } from "@/email/draftEmail";
import { locateEvidence } from "@/evidence/locateEvidence";
import type { Box } from "@/evidence/locateQuote";
import type { PdfPage } from "@/evidence/openPdf";
import { type Check, checkCertificate } from "@/rules/checkCertificate";
import type { Draft } from "@/playground/draft";
import type { Requirements } from "@/rules/requirements";
import { CheckList } from "./CheckList";
import { ComparisonTable } from "./ComparisonTable";
import { DocumentViewer } from "./DocumentViewer";
import { EmailDraft } from "./EmailDraft";
import { ReadingProgress } from "./ReadingProgress";
import { RequirementsForm } from "./RequirementsForm";
import { Verdict } from "./Verdict";

/** A check with the place where its value is printed, when we found it. */
export type LocatedCheck = Check & { box: Box | null };

type Props = {
  pages: PdfPage[];
  /** Null while the AI is still reading. */
  certificate: Certificate | null;
  /** Set when the visitor made this certificate. */
  draft: Draft | null;
  requirements: Requirements;
  onRequirementsChange: (requirements: Requirements) => void;
  onReset: () => void;
};

export function Review({ pages, certificate, draft, requirements, onRequirementsChange, onReset }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const checks = useMemo(
    () => (certificate ? locateChecks(checkCertificate(certificate, requirements, today()), pages) : []),
    [certificate, requirements, pages],
  );

  return (
    <div className="grid items-start gap-10 px-5 py-10 sm:px-10 lg:grid-cols-2">
      <div className="lg:sticky lg:top-6">
        <DocumentViewer pages={pages} checks={checks} isReading={!certificate} selectedId={selectedId} />
      </div>
      <div>
        <button type="button" onClick={onReset} className="cursor-pointer text-sm font-medium text-met underline">
          Check another certificate
        </button>
        {certificate ? (
          <>
            {draft && <ComparisonTable draft={draft} certificate={certificate} />}
            <Verdict insuredName={certificate.insuredName} checks={checks} />
            <CheckList checks={checks} pages={pages} selectedId={selectedId} onSelect={setSelectedId} />
            <EmailDraft email={draftEmail(certificate, checks)} />
            <details className="mt-6">
              <summary className="cursor-pointer font-medium">Adjust your requirements</summary>
              <div className="mt-4 border border-line p-5">
                <RequirementsForm requirements={requirements} onChange={onRequirementsChange} />
              </div>
            </details>
          </>
        ) : (
          <ReadingProgress requirements={requirements} />
        )}
      </div>
    </div>
  );
}

function locateChecks(checks: Check[], pages: PdfPage[]): LocatedCheck[] {
  return checks.map((check) => {
    const page = check.evidence && pages[check.evidence.page - 1];
    return { ...check, box: check.evidence && page ? locateEvidence(check.evidence, page) : null };
  });
}

/** The user's local date as YYYY-MM-DD, the format of the Canadian locale. */
function today(): string {
  return new Date().toLocaleDateString("en-CA");
}
