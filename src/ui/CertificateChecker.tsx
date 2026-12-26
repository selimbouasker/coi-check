"use client";

import { useState } from "react";
import type { Draft } from "@/playground/draft";
import { DEFAULT_REQUIREMENTS } from "@/rules/requirements";
import { FilePicker } from "./FilePicker";
import { Playground } from "./Playground";
import { RequirementsForm } from "./RequirementsForm";
import { Review } from "./Review";
import { useCertificateCheck } from "./useCertificateCheck";

export function CertificateChecker() {
  const [requirements, setRequirements] = useState(DEFAULT_REQUIREMENTS);
  const [isBuilding, setIsBuilding] = useState(false);
  /** Set when the visitor made the certificate, so we can compare it with what the AI read. */
  const [draft, setDraft] = useState<Draft | null>(null);
  const { state, start, reset } = useCertificateCheck();

  function check(file: Blob, source: Draft | null) {
    setDraft(source);
    start(file);
  }

  if (state.step !== "choosing") {
    return (
      <Review
        pages={state.pages}
        certificate={state.step === "done" ? state.certificate : null}
        draft={draft}
        requirements={requirements}
        onRequirementsChange={setRequirements}
        onReset={reset}
      />
    );
  }

  if (isBuilding) {
    return (
      <Playground initialDraft={draft} error={state.error} onCheck={check} onClose={() => setIsBuilding(false)} />
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_23rem]">
      <div className="px-5 py-12 sm:px-10 lg:py-16">
        <h1 className="max-w-2xl text-4xl leading-[1.08] tracking-[-0.035em] text-balance sm:text-[3.5rem]">
          Is your subcontractor covered for this job?
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted">
          Drop their certificate of insurance. See what meets your requirements, what is missing, and where it is
          written.
        </p>
        <FilePicker error={state.error} onPick={(file) => check(file, null)} onBuild={() => setIsBuilding(true)} />
      </div>
      <div className="border-line px-5 py-12 max-lg:border-t sm:px-10 lg:border-l lg:px-8 lg:py-16">
        <RequirementsForm requirements={requirements} onChange={setRequirements} />
      </div>
    </div>
  );
}
