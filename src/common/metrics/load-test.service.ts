import { Injectable } from '@nestjs/common';

export interface LoadResult {
  endpoint: string;
  samples: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  avgMs: number;
  maxMs: number;
  rps: number;
  errorRate: number;
}

@Injectable()
export class LoadTestService {
  async simulateComputeIterations(iterations: number, workFn: (i: number) => void): Promise<{ ms: number; perIterUs: number }> {
    const t0 = Date.now();
    for (let i = 0; i < iterations; i++) workFn(i);
    const ms = Date.now() - t0;
    return { ms, perIterUs: Math.round((ms / iterations) * 1000 * 100) / 100 };
  }

  summarize(endpoint: string, durations: number[], errors: number, elapsedMs: number): LoadResult {
    const sorted = [...durations].sort((a, b) => a - b);
    const pct = (p: number) => sorted.length ? sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)] : 0;
    const avg = sorted.length ? sorted.reduce((a, b) => a + b, 0) / sorted.length : 0;
    return {
      endpoint,
      samples: sorted.length,
      p50Ms: pct(50),
      p95Ms: pct(95),
      p99Ms: pct(99),
      avgMs: Math.round(avg * 100) / 100,
      maxMs: sorted.length ? sorted[sorted.length - 1] : 0,
      rps: elapsedMs ? Math.round((sorted.length / (elapsedMs / 1000)) * 100) / 100 : 0,
      errorRate: sorted.length ? Math.round((errors / sorted.length) * 10000) / 10000 : 0,
    };
  }
}
