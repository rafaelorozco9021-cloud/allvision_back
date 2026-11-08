import { MetricsService } from './metrics.service';

describe('MetricsService (ISO 25023 time behaviour)', () => {
  let svc: MetricsService;
  beforeEach(() => { svc = new MetricsService(); });

  it('calcula percentiles p50/p95 correctamente', () => {
    for (let i = 1; i <= 100; i++) svc.record({ method: 'GET', path: '/news', status: 200, durationMs: i * 10, timestamp: Date.now() });
    const snap = svc.snapshot();
    expect(snap.p50DurationMs).toBe(500);
    expect(snap.p95DurationMs).toBe(950);
    expect(snap.avgDurationMs).toBe(505);
    expect(snap.totalRequests).toBe(100);
  });

  it('errorRate con 5xx y 4xx', () => {
    svc.record({ method: 'GET', path: '/a', status: 200, durationMs: 10, timestamp: 1 });
    svc.record({ method: 'GET', path: '/a', status: 500, durationMs: 20, timestamp: 2 });
    svc.record({ method: 'GET', path: '/a', status: 404, durationMs: 5, timestamp: 3 });
    const snap = svc.snapshot();
    expect(snap.errorRate).toBeCloseTo(0.6667, 4);
    expect(snap.errorRequests).toBe(2);
    expect(snap.successRequests).toBe(1);
  });

  it('agrupa por path y status', () => {
    svc.record({ method: 'GET', path: '/news', status: 200, durationMs: 100, timestamp: 1 });
    svc.record({ method: 'GET', path: '/news', status: 200, durationMs: 200, timestamp: 2 });
    svc.record({ method: 'POST', path: '/scraper', status: 201, durationMs: 50, timestamp: 3 });
    const snap = svc.snapshot();
    expect(snap.byPath['/news'].count).toBe(2);
    expect(snap.byPath['/news'].avgMs).toBe(150);
    expect(snap.byStatus['200']).toBe(2);
  });

  it('vacío retorna ceros', () => {
    const snap = svc.snapshot();
    expect(snap.totalRequests).toBe(0);
    expect(snap.p95DurationMs).toBe(0);
  });
});
