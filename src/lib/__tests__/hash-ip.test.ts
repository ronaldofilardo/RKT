import { extractClientIp, hashIdentifier, hashIp } from '../hash-ip';

describe('hash-ip', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.IP_HASH_SECRET;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('extractClientIp retorna primeiro IP de x-forwarded-for e faz fallback para x-real-ip', () => {
    const reqForwarded = { headers: new Headers({ 'x-forwarded-for': '200.10.20.30, 10.0.0.1' }) };
    const reqReal = { headers: new Headers({ 'x-real-ip': '192.168.1.5' }) };
    const reqEmpty = { headers: new Headers() };

    expect(extractClientIp(reqForwarded)).toBe('200.10.20.30');
    expect(extractClientIp(reqReal)).toBe('192.168.1.5');
    expect(extractClientIp(reqEmpty)).toBeNull();
  });

  it('hashIp gera HMAC determinístico com prefixo v2: e ignora nulos/vazios', () => {
    process.env.IP_HASH_SECRET = 'segredo-teste-123';
    const first = hashIp('200.10.20.30');
    const second = hashIp(' 200.10.20.30 ');

    expect(first).toMatch(/^v2:[a-f0-9]{64}$/);
    expect(first).toBe(second);
    expect(hashIp(null)).toBeNull();
    expect(hashIp('   ')).toBeNull();
  });

  it('hashIdentifier normaliza caixa/espaços e respeita segredo configurado', () => {
    process.env.IP_HASH_SECRET = 'segredo-teste-123';
    const a = hashIdentifier('  User@RKT.com ');
    const b = hashIdentifier('user@rkt.com');

    expect(a).toMatch(/^v2:[a-f0-9]{64}$/);
    expect(a).toBe(b);
  });

  it('lança erro em produção quando IP_HASH_SECRET não está configurado', () => {
    process.env.NODE_ENV = 'production';
    expect(() => hashIp('200.10.20.30')).toThrow('IP_HASH_SECRET é obrigatório em produção.');
  });
});
