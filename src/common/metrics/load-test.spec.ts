import { LoadTestService } from './load-test.service';
import { ViralRankingService } from '../../ranking/services/viral-ranking.service';
import { NewsEntity } from '../../news/entities/news.entity';

describe('Pruebas de tiempo de carga (ISO 25023)', () => {
  const svc = new LoadTestService();
  const ranking = new ViralRankingService();

  it('ranking: tiempo por iteración < 1ms (sostenido)', async () => {
    const items: NewsEntity[] = Array.from({ length: 100 }, (_, i) => {
      const n = new NewsEntity();
      n.publishedAt = new Date(Date.now() - i * 3600_000);
      n.sourceCount = (i % 5) + 1;
      n.socialMetrics = { shares: i * 2, likes: i };
      return n;
    });
    const t0 = Date.now();
    for (const n of items) ranking.calculateScore(n);
    const per = (Date.now() - t0) / items.length;
    expect(per).toBeLessThan(1);
  }, 30000);

  it('ranking: 1000 iteraciones en < 500ms', async () => {
    const n = new NewsEntity();
    n.publishedAt = new Date();
    n.sourceCount = 3;
    n.socialMetrics = { shares: 50, likes: 20 };
    const t0 = Date.now();
    for (let i = 0; i < 1000; i++) ranking.calculateScore(n);
    expect(Date.now() - t0).toBeLessThan(500);
  }, 30000);

  it('summarize calcula p95 y rps', () => {
    const durations = Array.from({ length: 100 }, (_, i) => i + 1);
    const res = svc.summarize('/news', durations, 0, 1000);
    expect(res.p50Ms).toBe(50);
    expect(res.p95Ms).toBe(95);
    expect(res.p99Ms).toBe(99);
    expect(res.rps).toBe(100);
    expect(res.samples).toBe(100);
  });

  it('carga CPU ligera: 5000 iteraciones simple < 100ms', async () => {
    const { ms } = await svc.simulateComputeIterations(5000, (i) => { let s = 0; for (let j = 0; j < 10; j++) s += Math.sqrt(i + j); return s; });
    expect(ms).toBeLessThan(100);
  }, 30000);
});
