/**
 * @jest-environment jsdom
 */
import {
  isOnboarded,
  isOnboardedSession,
  markOnboarded,
  markOnboardedSession,
  onboardingProfileFor,
  onboardingProfileForArea,
  onboardingProfileForRole,
  onboardingStorageKey,
  resolveUserOnboarded,
} from '../onboarding';

describe('persistência do onboarding', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('usa a chave rkt_onboarded_<userId>', () => {
    expect(onboardingStorageKey('u-1')).toBe('rkt_onboarded_u-1');
  });

  it('começa pendente e passa a concluído após markOnboarded ou markOnboardedSession', () => {
    expect(isOnboarded('u-1')).toBe(false);
    expect(isOnboardedSession('u-1')).toBe(false);
    markOnboarded('u-1');
    markOnboardedSession('u-2');
    expect(isOnboarded('u-1')).toBe(true);
    expect(isOnboardedSession('u-2')).toBe(true);
  });

  it('resolveUserOnboarded prioriza onboardedAt do servidor e sessionStorage', () => {
    markOnboarded('u-local');
    expect(resolveUserOnboarded({ id: 'u-local', onboardedAt: null })).toBe(false);
    expect(resolveUserOnboarded({ id: 'u-srv', onboardedAt: '2026-12-07T00:00:00Z' })).toBe(true);
    expect(isOnboarded('u-srv')).toBe(true);

    markOnboardedSession('u-sess');
    expect(resolveUserOnboarded({ id: 'u-sess', onboardedAt: null })).toBe(true);
  });
});

describe('mapeamento de perfil', () => {
  it('mapeia áreas ativas e perfis', () => {
    expect(onboardingProfileForArea('ATLETA')).toBe('ATLETA');
    expect(onboardingProfileForArea('TREINADOR_CLUBE')).toBe('TREINADOR');
    expect(onboardingProfileForArea('GESTOR')).toBe('GESTOR');
    expect(onboardingProfileForArea('ADMIN')).toBeNull();
    expect(onboardingProfileForRole('COACH')).toBe('TREINADOR');
    expect(onboardingProfileFor('TREINADOR_AVULSO', 'ATLETA')).toBe('TREINADOR');
  });
});
