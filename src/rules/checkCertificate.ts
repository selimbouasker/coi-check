import type { Amount, Certificate, Evidence, Flag, Period } from "@/certificate/schema";
import { daysBetween, formatAmount, formatDate, isIsoDate } from "./format";
import type { Requirements } from "./requirements";

export type CheckStatus = "met" | "expiring" | "not_met" | "missing";

export type Check = {
  id: string;
  coverage: string;
  label: string;
  status: CheckStatus;
  required: string;
  found: string;
  evidence: Evidence | null;
};

type Subject = Pick<Check, "id" | "coverage" | "label">;

/** Compares a certificate with the requirements. `today` is YYYY-MM-DD. */
export function checkCertificate(
  certificate: Certificate,
  requirements: Requirements,
  today: string,
): Check[] {
  return [
    ...checkGeneralLiability(certificate.generalLiability, requirements, today),
    ...checkAutoLiability(certificate.autoLiability, requirements, today),
    ...checkWorkersCompensation(certificate.workersCompensation, requirements, today),
    ...checkUmbrella(certificate.umbrella, requirements, today),
  ];
}

function checkGeneralLiability(
  policy: Certificate["generalLiability"],
  requirements: Requirements,
  today: string,
): Check[] {
  const coverage = "General Liability";
  const checks = [
    checkAmount(
      { id: "gl-occurrence", coverage, label: "Each occurrence" },
      policy?.eachOccurrence,
      requirements.generalLiabilityEachOccurrence,
    ),
    checkAmount(
      { id: "gl-aggregate", coverage, label: "General aggregate" },
      policy?.generalAggregate,
      requirements.generalLiabilityAggregate,
    ),
    checkPeriod({ id: "gl-period", coverage, label: "Policy dates" }, policy?.period, requirements, today),
  ];
  if (requirements.additionalInsured) {
    checks.push(
      checkFlag({ id: "gl-additional-insured", coverage, label: "Additional insured" }, policy?.additionalInsured),
    );
  }
  if (requirements.waiverOfSubrogation) {
    checks.push(
      checkFlag({ id: "gl-waiver", coverage, label: "Waiver of subrogation" }, policy?.waiverOfSubrogation),
    );
  }
  return checks;
}

function checkAutoLiability(
  policy: Certificate["autoLiability"],
  requirements: Requirements,
  today: string,
): Check[] {
  const coverage = "Auto Liability";
  return [
    checkAmount(
      { id: "auto-limit", coverage, label: "Combined single limit" },
      policy?.combinedSingleLimit,
      requirements.autoCombinedSingleLimit,
    ),
    checkPeriod({ id: "auto-period", coverage, label: "Policy dates" }, policy?.period, requirements, today),
  ];
}

function checkWorkersCompensation(
  policy: Certificate["workersCompensation"],
  requirements: Requirements,
  today: string,
): Check[] {
  if (!requirements.workersCompensation) return [];
  const coverage = "Workers' Compensation";
  return [
    checkAmount(
      { id: "wc-employers-liability", coverage, label: "Employers' liability, each accident" },
      policy?.employersLiabilityEachAccident,
      requirements.employersLiabilityEachAccident,
    ),
    checkPeriod({ id: "wc-period", coverage, label: "Policy dates" }, policy?.period, requirements, today),
  ];
}

function checkUmbrella(
  policy: Certificate["umbrella"],
  requirements: Requirements,
  today: string,
): Check[] {
  if (!requirements.umbrella) return [];
  const coverage = "Umbrella";
  return [
    checkAmount(
      { id: "umbrella-occurrence", coverage, label: "Each occurrence" },
      policy?.eachOccurrence,
      requirements.umbrellaEachOccurrence,
    ),
    checkPeriod({ id: "umbrella-period", coverage, label: "Policy dates" }, policy?.period, requirements, today),
  ];
}

function checkAmount(subject: Subject, amount: Amount | null | undefined, minimum: number): Check {
  const required = `At least ${formatAmount(minimum)}`;
  if (!amount) return missing(subject, required);
  return {
    ...subject,
    status: amount.value >= minimum ? "met" : "not_met",
    required,
    found: formatAmount(amount.value),
    evidence: amount,
  };
}

function checkFlag(subject: Subject, flag: Flag | null | undefined): Check {
  const required = "Stated on the certificate";
  if (!flag) return missing(subject, required);
  return {
    ...subject,
    status: flag.value ? "met" : "not_met",
    required,
    found: flag.value ? "Stated" : "Not included",
    evidence: flag,
  };
}

function checkPeriod(
  subject: Subject,
  period: Period | null | undefined,
  requirements: Requirements,
  today: string,
): Check {
  const required = "Active today";
  if (!period || !isIsoDate(period.effectiveDate) || !isIsoDate(period.expirationDate)) {
    return missing(subject, required);
  }
  return { ...subject, required, evidence: period, ...describePeriod(period, requirements, today) };
}

function describePeriod(
  period: Period,
  requirements: Requirements,
  today: string,
): Pick<Check, "status" | "found"> {
  const daysLeft = daysBetween(today, period.expirationDate);
  if (daysLeft < 0) {
    return { status: "not_met", found: `Expired on ${formatDate(period.expirationDate)}` };
  }
  if (daysBetween(today, period.effectiveDate) > 0) {
    return { status: "not_met", found: `Starts on ${formatDate(period.effectiveDate)}` };
  }
  return {
    status: daysLeft <= requirements.expirationWarningDays ? "expiring" : "met",
    found: `Expires on ${formatDate(period.expirationDate)}`,
  };
}

function missing(subject: Subject, required: string): Check {
  return { ...subject, status: "missing", required, found: "Not found", evidence: null };
}
