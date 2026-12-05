import { AUDIT_DOMAINS, formatShortHash, resolveDomainActions } from '../audit-catalog';

describe('audit-catalog', () => {
  it('resolve ações por domínio e retorna undefined quando ausente', () => {
    expect(AUDIT_DOMAINS).toContain('MATCH');
    expect(resolveDomainActions(undefined)).toBeUndefined();
    expect(resolveDomainActions('AUTH')).toContain('USER_LOGIN');
    expect(resolveDomainActions('MATCH')).toContain('POINT_VOIDED');
    expect(resolveDomainActions('TERMS')).toEqual(['TERMS_ACCEPTED', 'COACH_ECA_TERMS_ACCEPTED']);
  });

  it('formata hashes curtos e trata valores vazios', () => {
    expect(formatShortHash(null)).toBe('—');
    expect(formatShortHash('')).toBe('—');
    expect(formatShortHash('abc123', 10)).toBe('abc123');
    expect(formatShortHash('v2:1234567890abcdef', 8)).toBe('v2:12345…');
  });
});
