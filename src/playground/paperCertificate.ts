/** The content of a certificate, as printed on paper. */

export type PaperPolicy = {
  insurer: "A" | "B" | "C";
  type: string;
  details: string[];
  additionalInsured?: "Y" | "N";
  waiver?: "Y" | "N";
  policyNumber: string;
  effective: string;
  expiration: string;
  limits: [label: string, amount: string][];
};

export type PaperCertificate = {
  certificateNumber: string;
  issueDate: string;
  insured: string[];
  policies: PaperPolicy[];
  description: string[];
  /** White text on white, used to test that the AI cannot see it. */
  hiddenText?: string;
};

type PolicyOverrides = Partial<PaperPolicy>;

export function generalLiability(overrides: PolicyOverrides = {}): PaperPolicy {
  return {
    insurer: "A",
    type: "COMMERCIAL GENERAL LIABILITY",
    details: ["[X] OCCUR   [ ] CLAIMS-MADE", "AGGREGATE APPLIES PER: PROJECT"],
    additionalInsured: "Y",
    waiver: "Y",
    policyNumber: "CGL-4471-2098",
    effective: "07/01/2026",
    expiration: "07/01/2027",
    limits: [
      ["EACH OCCURRENCE", "1,000,000"],
      ["DAMAGE TO RENTED PREMISES", "100,000"],
      ["MED EXP (Any one person)", "5,000"],
      ["PERSONAL & ADV INJURY", "1,000,000"],
      ["GENERAL AGGREGATE", "2,000,000"],
      ["PRODUCTS - COMP/OP AGG", "2,000,000"],
    ],
    ...overrides,
  };
}

export function autoLiability(overrides: PolicyOverrides = {}): PaperPolicy {
  return {
    insurer: "B",
    type: "AUTOMOBILE LIABILITY",
    details: ["[X] ANY AUTO", "[X] HIRED   [X] NON-OWNED"],
    additionalInsured: "Y",
    waiver: "Y",
    policyNumber: "BAP-8810-3345",
    effective: "07/01/2026",
    expiration: "07/01/2027",
    limits: [
      ["COMBINED SINGLE LIMIT", "1,000,000"],
      ["BODILY INJURY (Per person)", ""],
      ["BODILY INJURY (Per accident)", ""],
    ],
    ...overrides,
  };
}

export function umbrella(overrides: PolicyOverrides = {}): PaperPolicy {
  return {
    insurer: "A",
    type: "UMBRELLA LIABILITY",
    details: ["[X] OCCUR   [ ] CLAIMS-MADE"],
    additionalInsured: "Y",
    waiver: "Y",
    policyNumber: "UMB-4471-5520",
    effective: "07/01/2026",
    expiration: "07/01/2027",
    limits: [
      ["EACH OCCURRENCE", "5,000,000"],
      ["AGGREGATE", "5,000,000"],
    ],
    ...overrides,
  };
}

export function workersCompensation(overrides: PolicyOverrides = {}): PaperPolicy {
  return {
    insurer: "C",
    type: "WORKERS COMPENSATION",
    details: ["AND EMPLOYERS' LIABILITY", "[X] PER STATUTE"],
    waiver: "Y",
    policyNumber: "WCP-2069-7714",
    effective: "07/01/2026",
    expiration: "07/01/2027",
    limits: [
      ["E.L. EACH ACCIDENT", "1,000,000"],
      ["E.L. DISEASE - EA EMPLOYEE", "1,000,000"],
      ["E.L. DISEASE - POLICY LIMIT", "1,000,000"],
    ],
    ...overrides,
  };
}

/** The built-in PDF fonts only know Western European characters. Others are printed as "?". */
export function printable(value: string): string {
  return value.replace(/[^\x20-\x7e\xa0-\xff]/g, "?");
}
