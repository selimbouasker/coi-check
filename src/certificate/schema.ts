import { z } from "zod";

/** Where a value was read, so the user can check it against the document. */
const evidenceSchema = z.object({
  page: z.number().int().describe("Page number, starting at 1"),
  quote: z.string().describe("Text copied exactly from one line of the document"),
  area: z
    .object({ left: z.number().int(), top: z.number().int(), right: z.number().int(), bottom: z.number().int() })
    .describe("Where the quote is printed, in pixels of the page image, origin at the top left"),
});

const amountSchema = evidenceSchema.extend({
  value: z.number().describe("Amount in US dollars, digits only"),
});

const flagSchema = evidenceSchema.extend({
  value: z.boolean(),
});

const periodSchema = evidenceSchema.extend({
  effectiveDate: z.string().describe("YYYY-MM-DD"),
  expirationDate: z.string().describe("YYYY-MM-DD"),
});

/** What the AI reads on a certificate. A field is null when the document does not state it. */
export const certificateSchema = z.object({
  insuredName: z.string().nullable(),
  producerName: z.string().nullable(),
  generalLiability: z
    .object({
      period: periodSchema.nullable(),
      eachOccurrence: amountSchema.nullable(),
      generalAggregate: amountSchema.nullable(),
      additionalInsured: flagSchema.nullable(),
      waiverOfSubrogation: flagSchema.nullable(),
    })
    .nullable(),
  autoLiability: z
    .object({
      period: periodSchema.nullable(),
      combinedSingleLimit: amountSchema.nullable(),
    })
    .nullable(),
  umbrella: z
    .object({
      period: periodSchema.nullable(),
      eachOccurrence: amountSchema.nullable(),
    })
    .nullable(),
  workersCompensation: z
    .object({
      period: periodSchema.nullable(),
      employersLiabilityEachAccident: amountSchema.nullable(),
    })
    .nullable(),
});

export type Certificate = z.infer<typeof certificateSchema>;
export type Evidence = z.infer<typeof evidenceSchema>;
export type Amount = z.infer<typeof amountSchema>;
export type Flag = z.infer<typeof flagSchema>;
export type Period = z.infer<typeof periodSchema>;
