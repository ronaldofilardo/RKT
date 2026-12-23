import { clearAuthMeCache } from './auth-me-client';

export type OnboardingProfile =
  | 'ATLETA'
  | 'TREINADOR'
  | 'GESTOR'
  | 'ESPECTADOR'
  | 'RESPONSAVEL'
  | 'ANOTADOR';

export type OnboardingVariant =
  | 'ATLETA_AVULSO'
  | 'ATLETA_CLUBE_ADULTO'
  | 'ATLETA_CLUBE_MENOR'
  | 'TREINADOR'
  | 'TREINADOR_CLUBE'
  | 'GESTOR'
  | 'RESPONSAVEL'
  | 'RESPONSAVEL_ANOTADOR'
  | 'ANOTADOR'
  | 'ESPECTADOR';

const STORAGE_PREFIX = 'rkt_onboarded_';
const SESSION_PREFIX = 'rkt_onboarded_session_';
const ROLE_PROFILES: Record<string, OnboardingProfile> = {
  ATLETA: 'ATLETA', ATHLETE: 'ATLETA',
  TREINADOR: 'TREINADOR', COACH: 'TREINADOR',
  GESTOR: 'GESTOR', MANAGER: 'GESTOR',
  ESPECTADOR: 'ESPECTADOR', SPECTATOR: 'ESPECTADOR',
  RESPONSAVEL: 'RESPONSAVEL', GUARDIAN: 'RESPONSAVEL',
  ANOTADOR: 'ANOTADOR', ANNOTATOR: 'ANOTADOR',
};

export function onboardingStorageKey(userId: string): string { return `${STORAGE_PREFIX}${userId}`; }
export function onboardingSessionKey(userId: string): string { return `${SESSION_PREFIX}${userId}`; }

export function isOnboarded(userId: string): boolean {
  if (typeof window === 'undefined') return true;
  try { return window.localStorage.getItem(onboardingStorageKey(userId)) === '1'; } catch { return true; }
}

export function markOnboarded(userId: string): void {
  try { window.localStorage.setItem(onboardingStorageKey(userId), '1'); } catch {}
}

export function isOnboardedSession(userId: string): boolean {
  if (typeof window === 'undefined') return false;
  try { return window.sessionStorage.getItem(onboardingSessionKey(userId)) === '1'; } catch { return false; }
}

export function markOnboardedSession(userId: string): void {
  try { window.sessionStorage.setItem(onboardingSessionKey(userId), '1'); } catch {}
}

export function resolveUserOnboarded(user: { id: string; onboardedAt?: string | null }): boolean {
  if (user.onboardedAt) { markOnboarded(user.id); return true; }
  if (isOnboardedSession(user.id)) return true;
  if (user.onboardedAt === null) return false;
  return isOnboarded(user.id);
}

export async function completeOnboardingOnServer(userId?: string | null): Promise<void> {
  if (userId) { markOnboarded(userId); markOnboardedSession(userId); }
  clearAuthMeCache();
  try { await fetch('/api/auth/onboarding/complete', { method: 'POST' }); } catch {}
}

export function onboardingProfileForArea(area?: string | null): OnboardingProfile | null {
  if (area === 'ATLETA') return 'ATLETA';
  if (area === 'TREINADOR_CLUBE' || area === 'TREINADOR_AVULSO') return 'TREINADOR';
  if (area === 'GESTOR') return 'GESTOR';
  if (area === 'RESPONSAVEL') return 'RESPONSAVEL';
  if (area === 'ANOTADOR') return 'ANOTADOR';
  if (area === 'ESPECTADOR') return 'ESPECTADOR';
  return null;
}

export function onboardingProfileForRole(role?: string | null): OnboardingProfile | null {
  return role ? (ROLE_PROFILES[role.toUpperCase()] ?? null) : null;
}

export function onboardingProfileFor(area?: string | null, role?: string | null): OnboardingProfile | null {
  return onboardingProfileForArea(area) ?? onboardingProfileForRole(role);
}

export function resolveOnboardingVariant(
  profile: OnboardingProfile,
  athlete?: { ctIds?: string[]; isMinor?: boolean } | null,
  area?: string | null,
): OnboardingVariant {
  if (profile === 'ATLETA') {
    const isClubAthlete = Boolean(athlete?.ctIds && athlete.ctIds.length > 0);
    if (isClubAthlete) return athlete?.isMinor ? 'ATLETA_CLUBE_MENOR' : 'ATLETA_CLUBE_ADULTO';
    return 'ATLETA_AVULSO';
  }
  if (profile === 'TREINADOR' && area === 'TREINADOR_CLUBE') return 'TREINADOR_CLUBE';
  return profile;
}
