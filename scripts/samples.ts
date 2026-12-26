import {
  autoLiability,
  generalLiability,
  type PaperCertificate,
  umbrella,
  workersCompensation,
} from "@/playground/paperCertificate";
import type { PaperLook } from "@/playground/wearPaper";

type Sample = PaperCertificate & { fileName: string; look: PaperLook };

/** Fictional companies, people and policies. */
export const SAMPLES: Sample[] = [
  {
    fileName: "compliant",
    look: "clean",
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
    fileName: "low-limits",
    look: "scan",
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
    fileName: "expired",
    look: "fax",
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
