import { describe, expect, it } from "vitest";
import type { Certificate } from "@/certificate/schema";
import type { Check } from "@/rules/checkCertificate";
import { draftEmail } from "./draftEmail";

const certificate: Certificate = {
  insuredName: "Pinecrest Drywall Co.",
  producerName: "Juniper Street Insurance Agency",
  generalLiability: null,
  autoLiability: null,
  umbrella: null,
  workersCompensation: null,
};

function check(overrides: Partial<Check>): Check {
  return {
    id: "id",
    coverage: "General Liability",
    label: "Each occurrence",
    status: "met",
    required: "At least $1,000,000",
    found: "$1,000,000",
    evidence: null,
    ...overrides,
  };
}

describe("draftEmail", () => {
  it("writes nothing when every requirement is met", () => {
    expect(draftEmail(certificate, [check({})])).toBeNull();
  });

  it("states what was found and what is required", () => {
    const email = draftEmail(certificate, [check({ status: "not_met", found: "$500,000" })]);
    expect(email?.subject).toContain("Pinecrest Drywall Co.");
    expect(email?.body).toContain("General Liability, each occurrence: $500,000. Required: at least $1,000,000.");
  });

  it("sums up an absent policy in one line", () => {
    const email = draftEmail(certificate, [
      check({ status: "missing" }),
      check({ status: "missing", label: "Policy dates" }),
    ]);
    expect(email?.body).toContain("- General Liability: no policy found on the certificate.");
    expect(email?.body).not.toContain("Policy dates");
  });

  it("asks only for a renewal when coverage ends soon", () => {
    const email = draftEmail(certificate, [check({ status: "expiring", found: "Expires on Jan 20, 2027" })]);
    expect(email?.body).toContain("- General Liability: expires on Jan 20, 2027.");
    expect(email?.body).not.toContain("Before we can approve");
  });
});
