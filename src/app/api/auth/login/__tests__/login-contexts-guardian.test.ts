import { buildAvailableContexts } from '../login-contexts.logic';
import { resolveLoginArea } from '../login-response.logic';
import { computeLoginProfile } from '../login-profile-logic';
import { buildMeAccess } from '@/app/api/auth/me/me-access.logic';

describe('Multi-contexto Gestor/Treinador + Responsável Legal', () => {
  it('inclui contexto RESPONSAVEL junto com CT quando há guardianLinks ativos', () => {
    const contexts = buildAvailableContexts({
      memberships: [{ kind: 'GESTOR', ctId: 'ct1', ct: { id: 'ct1', name: 'Clube A', status: 'ACTIVE' } }],
      guardianLinks: [{ playerId: 'p1' }],
    });

    expect(contexts.map((c) => c.id)).toEqual(['ct1::GESTOR', 'RESPONSAVEL']);
    expect(contexts[1]).toEqual({
      id: 'RESPONSAVEL', label: 'Responsável Legal', role: 'RESPONSAVEL', type: 'RESPONSAVEL',
    });
  });

  it('resolveLoginArea mapeia contexto RESPONSAVEL para área RESPONSAVEL', () => {
    expect(
      resolveLoginArea({ id: 'RESPONSAVEL', label: 'Responsável Legal', role: 'RESPONSAVEL', type: 'RESPONSAVEL' }),
    ).toBe('RESPONSAVEL');
  });

  it('computeLoginProfile isola RESPONSAVEL quando chosenContextId é RESPONSAVEL', () => {
    const profile = computeLoginProfile(
      [{ kind: 'GESTOR', ctId: 'ct1', preset: null, status: 'ACTIVE' }],
      'ANNOTATOR',
      { isGuardian: true, chosenContextId: 'RESPONSAVEL' },
    );

    expect(profile.effectiveProfile).toBe('RESPONSAVEL');
    expect(profile.effectiveRole).toBe('ANNOTATOR');
    expect(profile.membershipKind).toBeNull();
  });

  it('buildMeAccess remove memberships de CT quando contextId é RESPONSAVEL', () => {
    const access = buildMeAccess(
      { role: 'ANNOTATOR', canOperate: true, memberships: [{ kind: 'TREINADOR', ctId: 'ct1' }] },
      new Date('2026-01-01T00:00:00Z'),
      'RESPONSAVEL',
    );

    expect(access.coach).toBeNull();
    expect(access.canOperate).toBe(true);
  });
});
