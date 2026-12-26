import type { Certificate } from "@/certificate/schema";
import { formatAmount } from "@/rules/format";
import type { Draft } from "./draft";
import { printable } from "./paperCertificate";

export type ComparedField = { label: string; printed: string; read: string; matches: boolean };

const NONE = "None";

/** Puts what was printed on a made-up certificate next to what the AI read. */
export function compareReading(draft: Draft, certificate: Certificate): ComparedField[] {
  const { generalLiability: general, autoLiability: auto, workersCompensation: workers } = certificate;
  const hasWorkers = draft.hasWorkersCompensation;
  return [
    compare("Insured", printable(draft.insuredName) || NONE, certificate.insuredName ?? NONE),
    compare("Each occurrence", formatAmount(draft.eachOccurrence), amount(general?.eachOccurrence?.value)),
    compare("General aggregate", formatAmount(draft.generalAggregate), amount(general?.generalAggregate?.value)),
    compare("General Liability ends", draft.generalExpiration, general?.period?.expirationDate ?? NONE),
    compare("Additional insured", yesNo(draft.additionalInsured), yesNo(general?.additionalInsured?.value)),
    compare("Waiver of subrogation", yesNo(draft.waiverOfSubrogation), yesNo(general?.waiverOfSubrogation?.value)),
    compare("Auto limit", formatAmount(draft.autoLimit), amount(auto?.combinedSingleLimit?.value)),
    compare("Auto Liability ends", draft.autoExpiration, auto?.period?.expirationDate ?? NONE),
    compare(
      "Employers' liability",
      hasWorkers ? formatAmount(draft.employersLiability) : NONE,
      amount(workers?.employersLiabilityEachAccident?.value),
    ),
    compare(
      "Workers' Compensation ends",
      hasWorkers ? draft.workersExpiration : NONE,
      workers?.period?.expirationDate ?? NONE,
    ),
  ];
}

function compare(label: string, printed: string, read: string): ComparedField {
  return { label, printed, read, matches: printed.trim().toLowerCase() === read.trim().toLowerCase() };
}

function amount(value: number | undefined): string {
  return value === undefined ? NONE : formatAmount(value);
}

function yesNo(value: boolean | undefined): string {
  return value ? "Yes" : "No";
}
