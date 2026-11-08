import { StoryClusterService } from './story-cluster.service';
import { DeduplicationService } from './deduplication.service';

function makeRepo() {
  return { find: jest.fn(), save: jest.fn().mockResolvedValue([]) } as any;
}

describe('StoryClusterService (ISO 25022 effectiveness)', () => {
  let svc: StoryClusterService;
  beforeEach(() => {
    svc = new StoryClusterService(makeRepo(), new DeduplicationService());
  });

  it('normalize lowercases, removes accents and outlet suffix', () => {
    expect(svc.normalize('COLOMBIA aprueba REFORMA - El Tiempo')).toBe('colombia aprueba reforma');
    expect(svc.normalize('García Márquez gana premio')).toBe('garcia marquez gana premio');
  });

  it('significantTokens filtra stopwords', () => {
    const toks = svc.significantTokens('colombia aprueba reforma laboral del congreso');
    expect(toks).toContain('colombia');
    expect(toks).toContain('reforma');
    expect(toks).not.toContain('del');
    expect(toks).not.toContain('de');
  });

  it('sameStory detecta misma historia por >=3 tokens y Jaccard', () => {
    const a: any = { id: '1', publishedAt: new Date('2026-01-01T00:00:00Z') };
    const b: any = { id: '2', publishedAt: new Date('2026-01-01T02:00:00Z') };
    const normA = svc.normalize('Colombia aprueba reforma laboral del congreso');
    const normB = svc.normalize('Congreso aprueba reforma laboral en Colombia');
    const tokA = svc.significantTokens(normA);
    const tokB = svc.significantTokens(normB);
    expect(svc.sameStory(a, normA, tokA, b, normB, tokB)).toBe(true);
  });

  it('sameStory rechaza historias distintas y fuera de ventana', () => {
    const a: any = { id: '1', publishedAt: new Date('2026-01-01T00:00:00Z') };
    const b: any = { id: '2', publishedAt: new Date('2026-01-01T01:00:00Z') };
    const c: any = { id: '3', publishedAt: new Date('2026-01-10T00:00:00Z') };
    expect(svc.sameStory(a, 'x', ['colombia'], b, 'y', ['niña'], )).toBe(false);
    expect(svc.sameStory(a, svc.normalize('a b c'), svc.significantTokens('a b c'), c, svc.normalize('a b c'), svc.significantTokens('a b c'))).toBe(false);
  });
});
