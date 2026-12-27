import { z } from "zod";
import type { Requirements } from "./requirements";

/** Checks requirements sent by another program. Kept apart so the web page does not load Zod. */
export const requirementsSchema: z.ZodType<Requirements> = z.object({
  generalLiabilityEachOccurrence: z.number(),
  generalLiabilityAggregate: z.number(),
  additionalInsured: z.boolean(),
  waiverOfSubrogation: z.boolean(),
  autoCombinedSingleLimit: z.number(),
  workersCompensation: z.boolean(),
  employersLiabilityEachAccident: z.number(),
  umbrella: z.boolean(),
  umbrellaEachOccurrence: z.number(),
  expirationWarningDays: z.number(),
});
