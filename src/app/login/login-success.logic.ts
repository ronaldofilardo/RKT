import { writeToSessionOnly } from '@/lib/auth-client';
import { clearAuthMeCache } from '@/lib/auth-me-client';
import { homeForProfileString } from '@/core/access/home';
import { homeForArea, type AreaCode } from '@/core/access/areas';
import { isAreaUrlsEnabled } from '@/lib/feature-flags';
import { sanitizeNextRedirect } from '@/core/access/safe-redirect.logic';
import type { LoginResponse } from '@/lib/auth-client-login';
import { onboardingProfileFor, onboardingProfileForArea } from '@/lib/onboarding';
import { shouldShowAreaTour } from '@/lib/onboarding-tour-flags';

async function shouldShowClubExitNotice(userId: string): Promise<boolean> {
  if (typeof fetch !== 'function') return false;
  const res = await fetch('/api/auth/club-removal-notice').catch(() => null);
  const body = res?.ok ? await res.json().catch(() => null) : null;
  const notice = body?.notice;
  if (!notice?.notice) return false;
  const ackKey = `rkt_unlink_notice_seen:${userId}:${notice.endedAt ?? 'unknown'}`;
  return !(typeof window !== 'undefined' && window.localStorage?.getItem(ackKey) === 'true');
}

function isBlockedNextForArea(candidate: string, activeArea: AreaCode | null): boolean {
  if (candidate.startsWith('/suporte')) return activeArea !== 'SUPORTE' && activeArea !== 'ADMIN';
  if (candidate.startsWith('/admin')) return activeArea !== 'ADMIN';
  if (candidate.startsWith('/gestor')) {
    return activeArea !== 'GESTOR' && activeArea !== 'SUPORTE' && activeArea !== 'ADMIN';
  }
  return false;
}

function resolveLoginDestination(
  rawNext: string | null,
  defaultHome: string,
  activeArea: AreaCode | null,
  activeContextId: string | null,
  availableAreas: string[],
): string {
  if (rawNext) {
    const candidate = sanitizeNextRedirect(rawNext, defaultHome);
    return isBlockedNextForArea(candidate, activeArea) ? defaultHome : candidate;
  }
  if (!activeArea && !activeContextId && isAreaUrlsEnabled() && availableAreas.length > 1) {
    return '/escolher-area';
  }
  return defaultHome;
}

export async function processLoginSuccess(
  data: LoginResponse,
  searchParams: URLSearchParams,
  pushRoute: (url: string) => void,
): Promise<void> {
  clearAuthMeCache();
  const effectiveProfile = (data.user as any).profile ?? data.user.role;
  const activeArea = (data.activeArea as AreaCode) ?? null;
  const finalProfile = effectiveProfile;
  const availableAreaCodes = (data.availableAreas ?? []).map((area) => area.code);

  writeToSessionOnly({
    userId: data.user.id,
    userRole: finalProfile,
    userName: data.user.name,
  });

  if (data.user.mustChangePassword) {
    pushRoute('/trocar-senha');
    return;
  }

  const inferredArea = data.availableAreas?.find((area) => onboardingProfileForArea(area.code))?.code as AreaCode | undefined;
  const resolvedArea = activeArea ?? inferredArea ?? null;
  const defaultHome = isAreaUrlsEnabled() && resolvedArea ? homeForArea(resolvedArea) : homeForProfileString(finalProfile);
  const destination = resolveLoginDestination(
    searchParams.get('next'),
    defaultHome,
    activeArea,
    data.activeContextId ?? null,
    availableAreaCodes,
  );

  if (await shouldShowClubExitNotice(data.user.id)) {
    pushRoute('/vinculo-encerrado');
    return;
  }

  const onboardingProfile = onboardingProfileFor(resolvedArea, finalProfile);
  if (onboardingProfile && shouldShowAreaTour(data.user.id, resolvedArea ?? onboardingProfile)) {
    const query = new URLSearchParams({ next: destination, perfil: onboardingProfile });
    pushRoute(`/onboarding?${query.toString()}`);
    return;
  }

  pushRoute(destination);
}
