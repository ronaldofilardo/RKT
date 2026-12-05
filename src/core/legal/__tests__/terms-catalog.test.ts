import { getTermsVersionSpec } from '../terms-catalog';

describe('terms-catalog', () => {
  it('resolve spec determinístico com SHA-256 para cada kind de termo', () => {
    const termos = getTermsVersionSpec('TERMOS');
    const resp = getTermsVersionSpec('RESPONSAVEL');
    const coach = getTermsVersionSpec('TREINADOR_ECA');

    expect(termos.version).toBe('2.0');
    expect(termos.archivedUrl).toBe('/termos');
    expect(termos.contentHash).toMatch(/^[a-f0-9]{64}$/);
    expect(resp.archivedUrl).toBe('/termos/responsavel');
    expect(resp.contentHash).not.toBe(termos.contentHash);
    expect(coach.contentHash).not.toBe(resp.contentHash);
  });

  it('permite especificar versão customizada mantendo hash determinístico', () => {
    const a = getTermsVersionSpec('PRIVACIDADE', '2.1');
    const b = getTermsVersionSpec('PRIVACIDADE', '2.1');

    expect(a).toEqual(b);
    expect(a.archivedUrl).toBe('/privacidade');
  });
});
