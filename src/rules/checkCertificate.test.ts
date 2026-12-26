import { describe, expect, it } from "vitest";
import type { Certificate } from "@/certificate/schema";
import { checkCertificate } from "./checkCertificate";
import { DEFAULT_REQUIREMENTS, type Requirements } from "./requirements";

const TODAY = "2026-12-28";
const evidence = { page: 1, quote: "quote", area: { left: 0, top: 0, right: 1, bottom: 1 } };
const period = { ...evidence, effectiveDate: "2026-07-01", expirationDate: "2027-07-01" };

const compliant: Certificate = {
  insuredName: "Harborline Electric LLC",
  producerName: "Juniper Street Insurance Agency",
  generalLiability: {
    period,
    eachOccurrence: { ...evidence, value: 1_000_000 },
    generalAggregate: { ...evidence, value: 2_000_000 },
    additionalInsured: { ...evidence, value: true },
    waiverOfSubrogation: { ...evidence, value: true },
  },
  autoLiability: { period, combinedSingleLimit: { ...evidence, value: 1_000_000 } },
  umbrella: null,
  workersCompensation: { period, employersLiabilityEachAccident: { ...evidence, value: 1_000_000 } },
};

function check(id: string, certificate: Certificate, requirements: Partial<Requirements> = {}) {
  const checks = checkCertificate(certificate, { ...DEFAULT_REQUIREMENTS, ...requirements }, TODAY);
  return checks.find((candidate) => candidate.id === id);
}

function withAutoExpiration(expirationDate: string): Certificate {
  return {
    ...compliant,
    autoLiability: { ...compliant.autoLiability!, period: { ...period, expirationDate } },
  };
}

describe("checkCertificate", () => {
  it("accepts limits exactly equal to the requirement", () => {
    const checks = checkCertificate(compliant, DEFAULT_REQUIREMENTS, TODAY);
    expect(checks.map((c) => c.status)).toEqual(checks.map(() => "met"));
  });

  it("rejects a limit below the requirement and shows both amounts", () => {
    expect(check("gl-occurrence", compliant, { generalLiabilityEachOccurrence: 2_000_000 })).toMatchObject({
      status: "not_met",
      required: "At least $2,000,000",
      found: "$1,000,000",
    });
  });

  it("reports every check of an absent policy as missing", () => {
    const certificate = { ...compliant, workersCompensation: null };
    expect(check("wc-employers-liability", certificate)?.status).toBe("missing");
    expect(check("wc-period", certificate)?.status).toBe("missing");
  });

  it("rejects an endorsement the certificate marks as not included", () => {
    const certificate: Certificate = {
      ...compliant,
      generalLiability: {
        ...compliant.generalLiability!,
        waiverOfSubrogation: { ...evidence, value: false },
      },
    };
    expect(check("gl-waiver", certificate)?.status).toBe("not_met");
  });

  it("skips what the contractor does not require", () => {
    expect(check("umbrella-occurrence", compliant)).toBeUndefined();
    expect(check("gl-waiver", compliant, { waiverOfSubrogation: false })).toBeUndefined();
    expect(check("wc-period", compliant, { workersCompensation: false })).toBeUndefined();
  });

  it.each([
    ["2026-12-27", "not_met"],
    ["2026-12-28", "expiring"],
    ["2027-01-27", "expiring"],
    ["2027-01-28", "met"],
  ])("handles a policy that expires on %s as %s", (expirationDate, status) => {
    expect(check("auto-period", withAutoExpiration(expirationDate))?.status).toBe(status);
  });

  it("rejects a policy that has not started", () => {
    const certificate: Certificate = {
      ...compliant,
      autoLiability: { ...compliant.autoLiability!, period: { ...period, effectiveDate: "2027-01-01" } },
    };
    expect(check("auto-period", certificate)).toMatchObject({ status: "not_met", found: "Starts on Jan 1, 2027" });
  });

  it("treats an unreadable date as missing", () => {
    expect(check("auto-period", withAutoExpiration("2027-13-45"))?.status).toBe("missing");
  });
});
