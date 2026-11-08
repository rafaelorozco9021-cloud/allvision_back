import { Injectable } from '@nestjs/common';

export interface RequestSample {
  method: string;
  path: string;
  status: number;
  durationMs: number;
  timestamp: number;
}

export interface MetricsSnapshot {
  totalRequests: number;
  successRequests: number;
  errorRequests: number;
  errorRate: number;
  avgDurationMs: number;
  p50DurationMs: number;
  p95DurationMs: number;
  maxDurationMs: number;
  samples: number;
  byStatus: Record<string, number>;
  byPath: Record<string, { count: number; avgMs: number; errors: number }>;
}

@Injectable()
export class MetricsService {
  private samples: RequestSample[] = [];
  private readonly maxSamples = 1000;

  record(sample: RequestSample): void {
    this.samples.push(sample);
    if (this.samples.length > this.maxSamples) {
      this.samples.splice(0, this.samples.length - this.maxSamples);
    }
  }

  recordError(path: string, status: number, durationMs = 0): void {
    this.record({ method: 'ERROR', path, status, durationMs, timestamp: Date.now() });
  }

  percentile(values: number[], p: number): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
    return sorted[Math.max(0, idx)];
  }

  snapshot(): MetricsSnapshot {
    const total = this.samples.length;
    if (total === 0) {
      return {
        totalRequests: 0,
        successRequests: 0,
        errorRequests: 0,
        errorRate: 0,
        avgDurationMs: 0,
        p50DurationMs: 0,
        p95DurationMs: 0,
        maxDurationMs: 0,
        samples: 0,
        byStatus: {},
        byPath: {},
      };
    }
    const durations = this.samples.map((s) => s.durationMs);
    const errorRequests = this.samples.filter((s) => s.status >= 400).length;
    const byStatus: Record<string, number> = {};
    const byPath: Record<string, { count: number; avgMs: number; errors: number; totalMs: number }> = {};
    for (const s of this.samples) {
      const key = String(s.status);
      byStatus[key] = (byStatus[key] || 0) + 1;
      const entry = byPath[s.path] || (byPath[s.path] = { count: 0, avgMs: 0, errors: 0, totalMs: 0 });
      entry.count++;
      entry.totalMs += s.durationMs;
      if (s.status >= 400) entry.errors++;
    }
    const byPathOut: MetricsSnapshot['byPath'] = {};
    for (const [k, v] of Object.entries(byPath)) {
      byPathOut[k] = { count: v.count, avgMs: Math.round((v.totalMs / v.count) * 100) / 100, errors: v.errors };
    }
    return {
      totalRequests: total,
      successRequests: total - errorRequests,
      errorRequests,
      errorRate: Math.round((errorRequests / total) * 10000) / 10000,
      avgDurationMs: Math.round((durations.reduce((a, b) => a + b, 0) / total) * 100) / 100,
      p50DurationMs: this.percentile(durations, 50),
      p95DurationMs: this.percentile(durations, 95),
      maxDurationMs: Math.max(...durations),
      samples: total,
      byStatus,
      byPath: byPathOut,
    };
  }

  clear(): void {
    this.samples = [];
  }
}
