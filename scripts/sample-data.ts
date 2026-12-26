/** Fictional companies, people and policies. Phone numbers use the reserved 555-01xx range. */

export type SamplePolicy = {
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

export type SampleCertificate = {
  fileName: string;
  certificateNumber: string;
  issueDate: string;
  insured: string[];
  policies: SamplePolicy[];
  description: string[];
};

type PolicyOverrides = Partial<SamplePolicy>;

function generalLiability(overrides: PolicyOverrides = {}): SamplePolicy {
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

function autoLiability(overrides: PolicyOverrides = {}): SamplePolicy {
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

function umbrella(overrides: PolicyOverrides = {}): SamplePolicy {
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

function workersCompensation(overrides: PolicyOverrides = {}): SamplePolicy {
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

export const SAMPLES: SampleCertificate[] = [
  {
    fileName: "compliant.pdf",
    certificateNumber: "26-10482",
    issueDate: "07/02/2026",
    insured: ["Harborline Electric LLC", "418 Tidewater Avenue", "Oakland, CA 94607"],
    policies: [generalLiability(), autoLiability(), umbrella(), workersCompensation()],
    description: [
      "Project: Alder Street Medical Offices, Building B. Electrical rough-in and finish work.",
      "Cedar Ridge Builders Inc. is included as additional insured under General Liability for ongoing and completed operations.",
      "Waiver of subrogation applies in favor of Cedar Ridge Builders Inc. as required by written contract.",
    ],
  },
  {
    fileName: "low-limits.pdf",
    certificateNumber: "26-11907",
    issueDate: "09/15/2026",
    insured: ["Pinecrest Drywall Co.", "2250 Foundry Road", "Sacramento, CA 95811"],
    policies: [
      generalLiability({
        waiver: "N",
        policyNumber: "CGL-5093-1176",
        effective: "09/10/2026",
        expiration: "09/10/2027",
        limits: [
          ["EACH OCCURRENCE", "500,000"],
          ["DAMAGE TO RENTED PREMISES", "50,000"],
          ["MED EXP (Any one person)", "5,000"],
          ["PERSONAL & ADV INJURY", "500,000"],
          ["GENERAL AGGREGATE", "1,000,000"],
          ["PRODUCTS - COMP/OP AGG", "1,000,000"],
        ],
      }),
      autoLiability({ policyNumber: "BAP-9127-0048", effective: "09/10/2026", expiration: "09/10/2027" }),
      workersCompensation({ policyNumber: "WCP-3318-4402", effective: "09/10/2026", expiration: "09/10/2027" }),
    ],
    description: [
      "Project: Alder Street Medical Offices, Building B. Interior framing and drywall.",
      "Cedar Ridge Builders Inc. is included as additional insured under General Liability for ongoing operations.",
    ],
  },
  {
    fileName: "expired.pdf",
    certificateNumber: "25-08836",
    issueDate: "11/20/2025",
    insured: ["Blue Heron Plumbing Inc.", "77 Quarry Lane", "San Jose, CA 95112"],
    policies: [
      generalLiability({ policyNumber: "CGL-3820-6641", effective: "11/15/2025", expiration: "11/15/2026" }),
      autoLiability({ policyNumber: "BAP-7754-2219", effective: "01/20/2026", expiration: "01/20/2027" }),
    ],
    description: [
      "Project: Alder Street Medical Offices, Building B. Plumbing rough-in.",
      "Cedar Ridge Builders Inc. is included as additional insured under General Liability for ongoing and completed operations.",
      "Waiver of subrogation applies in favor of Cedar Ridge Builders Inc. as required by written contract.",
    ],
  },
];
