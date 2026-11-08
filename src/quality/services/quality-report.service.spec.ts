import { QualityReportService } from './quality-report.service';

describe('QualityReportService (ISO 25000)', () => {
  it('retorna estructura SQuaRE con modelos', async () => {
    const dataMock = { evaluate: jest.fn().mockResolvedValue({ total: 10, levels: { completeness: 'pass', accuracy: 'pass', consistency: 'pass', uniqueness: 'pass' } }) };
    const productMock = { evaluate: jest.fn().mockReturnValue({ timeBehaviour: { level: 'pass' }, faultTolerance: { level: 'pass' }, availability: { level: 'pass' } }) };
    const useMock = { evaluate: jest.fn().mockResolvedValue({ total: 5, levels: { effectiveness: 'pass', satisfaction: 'pass', freedomOfRisk: 'pass', contextCoverage: 'pass' } }) };
    const svc = new QualityReportService(dataMock as any, productMock as any, useMock as any);
    const rep = await svc.fullReport();
    expect(rep.standard).toBe('ISO/IEC 25000:2014 SQuaRE');
    expect(rep.models.productQuality).toBe('ISO/IEC 25010:2011');
    expect(rep.models.dataQuality).toBe('ISO/IEC 25024:2015');
    expect(rep.overall).toBe('pass');
  });
});
