"use client";

import { useState } from "react";
import { DEFAULT_REQUIREMENTS } from "@/rules/requirements";
import { FilePicker } from "./FilePicker";
import { RequirementsForm } from "./RequirementsForm";
import { Review } from "./Review";
import { useCertificateCheck } from "./useCertificateCheck";

export function CertificateChecker() {
  const [requirements, setRequirements] = useState(DEFAULT_REQUIREMENTS);
  const { state, start, reset } = useCertificateCheck();

  if (state.step !== "choosing") {
    return (
      <Review
        pages={state.pages}
        certificate={state.step === "done" ? state.certificate : null}
        requirements={requirements}
        onRequirementsChange={setRequirements}
        onReset={reset}
      />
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
        <FilePicker error={state.error} onPick={start} />
      </div>
      <div className="border-line px-5 py-12 max-lg:border-t sm:px-10 lg:border-l lg:px-8 lg:py-16">
        <RequirementsForm requirements={requirements} onChange={setRequirements} />
      </div>
    </div>
  );
}
