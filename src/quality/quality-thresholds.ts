export const QualityThresholds = {
  responseTimeP95Ms: 800,
  errorRateMax: 0.05,
  availabilityMin: 0.99,
  dataCompletenessMin: 0.95,
  dataAccuracyMin: 0.95,
  dataConsistencyMin: 0.98,
  dataUniquenessMin: 0.99,
  clusterPrecisionMin: 0.85,
  dedupThreshold: 0.85,
  titleDefectMax: 0.02,
  viralScoreMin: 0,
  viralScoreMax: 100,
} as const;

export type QualityThresholdsType = typeof QualityThresholds;
