import { GENESIS_HASH, canonicalJson, computeAuditHash, verifyAuditChain } from '../audit-hash.logic';

describe('audit-hash.logic', () => {
  const baseDate = new Date('2026-12-05T10:00:00.000Z');

  it('canonicalJson gera saída determinística independente da ordem das chaves', () => {
    expect(canonicalJson({ b: 2, a: { z: true, m: 'x' }, skip: undefined })).toBe('{"a":{"m":"x","z":true},"b":2}');
  });

  it('verifyAuditChain valida cadeia íntegra iniciada em GENESIS', () => {
    const e1Base = {
      chainSeq: 1, prevHash: GENESIS_HASH, actorUserId: 'u-1', action: 'USER_LOGIN',
      resourceType: 'User', resourceId: 'u-1', meta: { userAgent: 'Chrome', b: 1 }, createdAt: baseDate,
    };
    const e1 = { ...e1Base, hash: computeAuditHash(e1Base) };
    const e2Base = {
      chainSeq: 2, prevHash: e1.hash, actorUserId: 'u-1', action: 'USER_LOGOUT',
      resourceType: 'User', resourceId: 'u-1', meta: null, createdAt: '2026-12-05T10:05:00.000Z',
    };
    const e2 = { ...e2Base, hash: computeAuditHash(e2Base) };

    expect(verifyAuditChain([e2, e1])).toEqual({ valid: true, checked: 2, brokenAtSeq: null, reason: null });
  });

  it('verifyAuditChain acusa HASH_MISMATCH quando um campo é adulterado', () => {
    const e1Base = {
      chainSeq: 1, prevHash: GENESIS_HASH, actorUserId: 'u-1', action: 'USER_LOGIN',
      resourceType: 'User', resourceId: 'u-1', createdAt: baseDate,
    };
    const e1 = { ...e1Base, hash: computeAuditHash(e1Base), action: 'USER_DELETED' };

    expect(verifyAuditChain([e1])).toEqual({ valid: false, checked: 0, brokenAtSeq: 1, reason: 'HASH_MISMATCH' });
  });

  it('verifyAuditChain acusa PREV_HASH_MISMATCH quando encadeamento é quebrado', () => {
    const e1Base = {
      chainSeq: 1, prevHash: GENESIS_HASH, action: 'USER_LOGIN', resourceType: 'User', createdAt: baseDate,
    };
    const e1 = { ...e1Base, hash: computeAuditHash(e1Base) };
    const e2Base = {
      chainSeq: 2, prevHash: 'hash-forjado', action: 'USER_LOGOUT', resourceType: 'User', createdAt: baseDate,
    };
    const e2 = { ...e2Base, hash: computeAuditHash(e2Base) };

    expect(verifyAuditChain([e1, e2])).toEqual({ valid: false, checked: 1, brokenAtSeq: 2, reason: 'PREV_HASH_MISMATCH' });
  });
});
