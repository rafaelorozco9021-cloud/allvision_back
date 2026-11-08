import { SummaryService } from './summary.service';

describe('SummaryService (ISO 25024 accuracy)', () => {
  const svc = new SummaryService();

  it('trunca a 150 caracteres sin cortar la palabra', () => {
    const long = 'a '.repeat(200);
    const out = svc.generateSummary(long);
    expect(out.length).toBeLessThanOrEqual(151);
    expect(out.endsWith('…') || out.length <= 150).toBe(true);
  });

  it('elimina boilerplate The post', () => {
    const out = svc.generateSummary('The post Juegos Suramericanos 2026: Brazil dominó y ganó');
    expect(out).not.toMatch(/The post/);
  });

  it('decodifica entidades', () => {
    expect(svc.generateSummary('A &amp; B')).toBe('A & B');
  });
});
