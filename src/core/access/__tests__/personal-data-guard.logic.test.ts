import { canSelfAnonymize, isAdminOrSuporteActor } from '../personal-data-guard.logic';

describe('isAdminOrSuporteActor', () => {
  it.each([
    ['role ADMIN', { memberships: [] }, 'ADMIN', true],
    ['membership ADMIN ativa', { memberships: [{ kind: 'PLATAFORMA', preset: 'ADMIN', status: 'ACTIVE' }] }, 'ANNOTATOR', true],
    ['membership SUPORTE ativa', { memberships: [{ kind: 'PLATAFORMA', preset: 'SUPORTE', status: 'ACTIVE' }] }, 'ANNOTATOR', true],
    ['membership SUPORTE encerrada', { memberships: [{ kind: 'PLATAFORMA', preset: 'SUPORTE', status: 'ENDED' }] }, 'ANNOTATOR', false],
    ['ator comum sem memberships', {}, 'ANNOTATOR', false],
    ['ator nulo', null, null, false],
  ])('%s -> %s', (_label, actor, role, expected) => {
    expect(isAdminOrSuporteActor(actor, role)).toBe(expected);
  });
});

describe('canSelfAnonymize', () => {
  const base = {
    isAdminOrSuporte: false,
    isMinorAthlete: false,
    hasActiveGestorCt: false,
    hasActiveGuardianLink: false,
  };

  it('permite encerramento para adulto sem bloqueios', () => {
    expect(canSelfAnonymize(base)).toEqual({ allowed: true });
  });

  it.each([
    ['ADMIN/SUPORTE', { isAdminOrSuporte: true }, 403],
    ['atleta menor', { isMinorAthlete: true }, 403],
    ['GESTOR com CT ativo', { hasActiveGestorCt: true }, 409],
    ['RESPONSAVEL com dependente', { hasActiveGuardianLink: true }, 409],
  ])('bloqueia %s com status %s', (_label, patch, status) => {
    expect(canSelfAnonymize({ ...base, ...patch })).toEqual(
      expect.objectContaining({ allowed: false, status }),
    );
  });
});
