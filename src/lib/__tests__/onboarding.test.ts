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
  resolveOnboardingVariant,
  resolveUserOnboarded,
} from '../onboarding';
import {
  isGuardianAnnotatorTourDone,
  markGuardianAnnotatorTourDone,
} from '../onboarding-tour-flags';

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
    markOnboardedSession('u-sess');
    expect(resolveUserOnboarded({ id: 'u-sess', onboardedAt: null })).toBe(true);
  });

  it('persiste flag local do mini tour de responsável anotador', () => {
    expect(isGuardianAnnotatorTourDone('g-1')).toBe(false);
    markGuardianAnnotatorTourDone('g-1');
    expect(isGuardianAnnotatorTourDone('g-1')).toBe(true);
  });
});

describe('mapeamento de perfil e subperfis', () => {
  it('mapeia áreas ativas incluindo RESPONSAVEL', () => {
    expect(onboardingProfileForArea('ATLETA')).toBe('ATLETA');
    expect(onboardingProfileForArea('TREINADOR_CLUBE')).toBe('TREINADOR');
    expect(onboardingProfileForArea('GESTOR')).toBe('GESTOR');
    expect(onboardingProfileForArea('RESPONSAVEL')).toBe('RESPONSAVEL');
    expect(onboardingProfileForArea('ADMIN')).toBeNull();
    expect(onboardingProfileForRole('COACH')).toBe('TREINADOR');
    expect(onboardingProfileFor('TREINADOR_AVULSO', 'ATLETA')).toBe('TREINADOR');
  });

  it('resolve subperfil de atleta avulso, clube adulto e clube menor', () => {
    expect(resolveOnboardingVariant('ATLETA', null)).toBe('ATLETA_AVULSO');
    expect(resolveOnboardingVariant('ATLETA', { ctIds: [], isMinor: true })).toBe('ATLETA_AVULSO');
    expect(resolveOnboardingVariant('ATLETA', { ctIds: ['ct-1'], isMinor: false })).toBe('ATLETA_CLUBE_ADULTO');
    expect(resolveOnboardingVariant('ATLETA', { ctIds: ['ct-1'], isMinor: true })).toBe('ATLETA_CLUBE_MENOR');
  });
});
