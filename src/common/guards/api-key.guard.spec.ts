import { ApiKeyGuard } from './api-key.guard';

function mockCtx(handler: any = {}) {
  const req = { headers: {}, query: {} as any };
  return {
    getHandler: () => handler,
    getClass: () => ({}),
    switchToHttp: () => ({ getRequest: () => req }),
    __req: req,
  } as any;
}

describe('ApiKeyGuard (ISO 25010 security)', () => {
  it('permite @Public', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(true) } as any;
    const config = { get: jest.fn().mockReturnValue('secret') } as any;
    const guard = new ApiKeyGuard(config, reflector);
    expect(guard.canActivate(mockCtx())).toBe(true);
  });

  it('rechaza sin key cuando no es pública', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(false) } as any;
    const config = { get: jest.fn().mockReturnValue('secret') } as any;
    const guard = new ApiKeyGuard(config, reflector);
    expect(() => guard.canActivate(mockCtx())).toThrow('Invalid or missing API key');
  });

  it('permite key válida por header', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(false) } as any;
    const config = { get: jest.fn().mockReturnValue('secret') } as any;
    const guard = new ApiKeyGuard(config, reflector);
    const ctx = mockCtx();
    ctx.__req.headers['x-api-key'] = 'secret';
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('rechaza todo si API_KEY no está configurada', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(false) } as any;
    const config = { get: jest.fn().mockReturnValue(undefined) } as any;
    const guard = new ApiKeyGuard(config, reflector);
    expect(() => guard.canActivate(mockCtx())).toThrow('API_KEY no esta configurada');
  });
});
