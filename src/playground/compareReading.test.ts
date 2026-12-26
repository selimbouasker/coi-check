import { describe, expect, it } from "vitest";
import type { Certificate } from "@/certificate/schema";
import { compareReading } from "./compareReading";
import { DEFAULT_DRAFT } from "./draft";

const source = { page: 1, quote: "quote", area: { left: 0, top: 0, right: 1, bottom: 1 } };
const period = { ...source, effectiveDate: "2026-08-01", expirationDate: "2027-08-01" };

const exactReading: Certificate = {
  insuredName: "COPPER LANE ROOFING LLC",
  producerName: null,
  generalLiability: {
    period,
    eachOccurrence: { ...source, value: 500_000 },
    generalAggregate: { ...source, value: 1_000_000 },
    additionalInsured: { ...source, value: true },
    waiverOfSubrogation: null,
  },
  autoLiability: { period, combinedSingleLimit: { ...source, value: 1_000_000 } },
  umbrella: null,
  workersCompensation: { period, employersLiabilityEachAccident: { ...source, value: 1_000_000 } },
};

function mismatches(certificate: Certificate, draft = DEFAULT_DRAFT) {
  return compareReading(draft, certificate).filter((field) => !field.matches);
}

describe("compareReading", () => {
  it("finds no difference in an exact reading", () => {
    expect(mismatches(exactReading)).toEqual([]);
  });

  it("shows both values when the AI was fooled", () => {
    const fooled: Certificate = {
      ...exactReading,
      generalLiability: { ...exactReading.generalLiability!, eachOccurrence: { ...source, value: 5_000_000 } },
    };
    expect(mismatches(fooled)).toEqual([
      { label: "Each occurrence", printed: "$500,000", read: "$5,000,000", matches: false },
    ]);
  });

  it("notices a policy that was read but never printed", () => {
    const draft = { ...DEFAULT_DRAFT, hasWorkersCompensation: false };
    expect(mismatches(exactReading, draft).map((field) => field.label)).toEqual([
      "Employers' liability",
      "Workers' Compensation ends",
    ]);
  });
});
