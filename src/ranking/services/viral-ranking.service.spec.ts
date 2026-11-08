import { ViralRankingService } from './viral-ranking.service';
import { NewsEntity } from '../../news/entities/news.entity';

function makeNews(partial: Partial<NewsEntity> = {}): NewsEntity {
  const n = new NewsEntity();
  n.publishedAt = new Date();
  n.sourceCount = 1;
  n.socialMetrics = null;
  Object.assign(n, partial);
  return n;
}

describe('ViralRankingService (ISO 25023)', () => {
  const svc = new ViralRankingService();

  it('score 0-100 y recencia decae con horas', () => {
    const now = new Date();
    const recent = makeNews({ publishedAt: now });
    const old = makeNews({ publishedAt: new Date(now.getTime() - 48 * 3600_000) });
    expect(svc.calculateScore(recent)).toBeGreaterThan(svc.calculateScore(old));
    expect(svc.calculateScore(recent)).toBeGreaterThanOrEqual(0);
    expect(svc.calculateScore(recent)).toBeLessThanOrEqual(100);
  });

  it('multi-fuente incrementa score', () => {
    const single = makeNews({ sourceCount: 1 });
    const multi = makeNews({ sourceCount: 4 });
    expect(svc.calculateScore(multi)).toBeGreaterThan(svc.calculateScore(single));
  });

  it('social metrics suma con tope 100', () => {
    const noSocial = makeNews({ socialMetrics: null });
    const withSocial = makeNews({ socialMetrics: { shares: 1000, likes: 1000 } });
    expect(svc.calculateScore(withSocial)).toBeGreaterThan(svc.calculateScore(noSocial));
    expect(svc.calculateScore(withSocial)).toBeLessThanOrEqual(100);
  });
});
