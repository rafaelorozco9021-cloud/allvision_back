import { DeduplicationService } from './deduplication.service';

describe('DeduplicationService (ISO 25024 uniqueness)', () => {
  const svc = new DeduplicationService();

  it('titulares idénticos son similares', () => {
    expect(svc.isSimilar('Colombia aprueba reforma laboral', 'Colombia aprueba reforma laboral')).toBe(true);
  });

  it('titulares distintos no son similares', () => {
    expect(svc.isSimilar('Colombia aprueba reforma laboral', 'Niña hace truco con balón en Madrid')).toBe(false);
  });

  it('variaciones leves pasan umbral 0.85', () => {
    expect(svc.isSimilar('Colombia aprueba reforma laboral', 'Colombia aprueba la reforma laboral')).toBe(true);
  });
});
