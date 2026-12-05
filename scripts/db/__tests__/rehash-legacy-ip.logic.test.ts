import { hashIdentifier, hashIp } from '../../../src/lib/hash-ip';
import { rehashLegacyIpValue, sanitizeLegacyAuditRow } from '../rehash-legacy-ip.logic';

describe('rehash-legacy-ip.logic', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, IP_HASH_SECRET: 'segredo-migracao-123' };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('converte base64 de IP legado para HMAC v2: e zera local/unknown', () => {
    const legacyB64 = Buffer.from('200.10.20.30, 10.0.0.1').toString('base64');
    const localB64 = Buffer.from('local').toString('base64');

    expect(rehashLegacyIpValue(legacyB64)).toEqual({ changed: true, nextValue: hashIp('200.10.20.30') });
    expect(rehashLegacyIpValue(localB64)).toEqual({ changed: true, nextValue: null });
    expect(rehashLegacyIpValue(hashIp('200.10.20.30'))).toEqual({ changed: false, nextValue: hashIp('200.10.20.30') });
    expect(rehashLegacyIpValue(null)).toEqual({ changed: false, nextValue: null });
  });

  it('sanitiza LOGIN_FAILED e PASSWORD_RESET_TOKEN_ISSUED removendo PII em texto puro', () => {
    const loginRes = sanitizeLegacyAuditRow('LOGIN_FAILED', '12345678900', {
      reason: 'INVALID_PASSWORD',
      identifier: '12345678900',
      ip: '200.10.20.30',
    });
    expect(loginRes).toEqual({
      changed: true,
      nextResourceId: null,
      nextMeta: { reason: 'INVALID_PASSWORD', identifierHash: hashIdentifier('12345678900') },
    });

    const resetRes = sanitizeLegacyAuditRow('PASSWORD_RESET_TOKEN_ISSUED', 'u-1', {
      targetEmail: 'user@rkt.com',
    });
    expect(resetRes).toEqual({ changed: true, nextResourceId: 'u-1', nextMeta: null });
  });
});
