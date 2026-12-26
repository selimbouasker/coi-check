/** What the general contractor asks of a subcontractor. Amounts are minimums in US dollars. */
export type Requirements = {
  generalLiabilityEachOccurrence: number;
  generalLiabilityAggregate: number;
  additionalInsured: boolean;
  waiverOfSubrogation: boolean;
  autoCombinedSingleLimit: number;
  workersCompensation: boolean;
  employersLiabilityEachAccident: number;
  umbrella: boolean;
  umbrellaEachOccurrence: number;
  expirationWarningDays: number;
};

/** Common starting values. Real contracts vary by state, trade and project size. */
export const DEFAULT_REQUIREMENTS: Requirements = {
  generalLiabilityEachOccurrence: 1_000_000,
  generalLiabilityAggregate: 2_000_000,
  additionalInsured: true,
  waiverOfSubrogation: true,
  autoCombinedSingleLimit: 1_000_000,
  workersCompensation: true,
  employersLiabilityEachAccident: 1_000_000,
  umbrella: false,
  umbrellaEachOccurrence: 1_000_000,
  expirationWarningDays: 30,
};
