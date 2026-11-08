import { Injectable } from '@nestjs/common';
import { MetricsService } from '../../common/metrics/metrics.service';
import { QualityThresholds } from '../quality-thresholds';

@Injectable()
export class ProductQualityService {
  constructor(private readonly metrics: MetricsService) {}

  evaluate() {
    const snap = this.metrics.snapshot();
    const timeBehaviour = snap.p95DurationMs <= QualityThresholds.responseTimeP95Ms ? 'pass' : 'fail';
    const faultTolerance = snap.errorRate <= QualityThresholds.errorRateMax ? 'pass' : 'fail';
    const availability = snap.totalRequests === 0 ? 1 : 1 - snap.errorRate;
    const availabilityLevel = availability >= QualityThresholds.availabilityMin ? 'pass' : 'fail';
    return {
      timeBehaviour: {
        p95Ms: snap.p95DurationMs,
        avgMs: snap.avgDurationMs,
        maxMs: snap.maxDurationMs,
        thresholdMs: QualityThresholds.responseTimeP95Ms,
        level: timeBehaviour,
      },
      faultTolerance: {
        errorRate: snap.errorRate,
        total: snap.totalRequests,
        errors: snap.errorRequests,
        threshold: QualityThresholds.errorRateMax,
        level: faultTolerance,
      },
      availability: {
        value: Math.round(availability * 10000) / 10000,
        threshold: QualityThresholds.availabilityMin,
        level: availabilityLevel,
      },
      snapshot: snap,
      thresholds: QualityThresholds,
    };
  }
}
