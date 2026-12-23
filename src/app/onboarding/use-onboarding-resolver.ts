import { sanitizeNextRedirect } from '@/core/access/safe-redirect.logic';
import { homeForArea, type AreaCode } from '@/core/access/areas';
import { isAreaUrlsEnabled } from '@/lib/feature-flags';
import type { AuthMePayload } from '@/lib/auth-me-client';
import {
  onboardingProfileFor,
  onboardingProfileForArea,
  resolveOnboardingVariant,
  type OnboardingProfile,
  type OnboardingVariant,
} from '@/lib/onboarding';
import { shouldShowAreaTour } from '@/lib/onboarding-tour-flags';

export interface ResolvedOnboarding {
  userId: string | null;
  area: string | null;
  profile: OnboardingProfile | null;
  variant: OnboardingVariant | null;
  destination: string;
  shouldSkipToDestination: boolean;
  isReplay: boolean;
  isGuardianAnnotatorMini: boolean;
}

function findInferredArea(data: AuthMePayload | null): AreaCode | null {
  const areas = data?.availableAreas ?? [];
  const found = areas.find((item) => onboardingProfileForArea(item.code))?.code;
  return (found as AreaCode | undefined) ?? null;
}

function resolveDestination(rawNext: string | null, resolvedArea: AreaCode | null): string {
  const areaHome = isAreaUrlsEnabled() && resolvedArea ? homeForArea(resolvedArea) : '/dashboard';
  return sanitizeNextRedirect(rawNext, areaHome);
}

function isBlockedForArea(
  userId: string | null,
  profile: OnboardingProfile | null,
  area: string | null,
  tourArea: string | null,
  isReplay: boolean,
): boolean {
  if (!userId || !profile) return false;
  const upper = (area ?? '').toUpperCase();
  if (upper === 'ADMIN' || upper === 'SUPORTE') return true;
  if (isReplay) return false;
  return !shouldShowAreaTour(userId, tourArea);
}

function buildMiniTourResult(
  userId: string | null,
  destination: string,
  isReplay: boolean,
): ResolvedOnboarding {
  return {
    userId, area: 'RESPONSAVEL', profile: 'RESPONSAVEL', variant: 'RESPONSAVEL_ANOTADOR',
    destination, shouldSkipToDestination: false, isReplay, isGuardianAnnotatorMini: true,
  };
}

export function resolveOnboardingFromMe(
  data: AuthMePayload | null,
  params: URLSearchParams,
): ResolvedOnboarding {
  const isReplay = params.get('replay') === '1';
  const area = (data?.activeArea ?? null) as AreaCode | null;
  const resolvedArea = area ?? findInferredArea(data);
  const destination = resolveDestination(params.get('next'), resolvedArea);
  const userId = data?.user?.id ?? null;

  if (params.get('mode') === 'guardian-annotator') {
    return buildMiniTourResult(userId, destination, isReplay);
  }

  const paramPerfil = params.get('perfil');
  const profile =
    onboardingProfileFor(area, paramPerfil ?? data?.user?.role) ??
    onboardingProfileForArea(resolvedArea);
  const tourArea = area ?? paramPerfil ?? resolvedArea ?? profile;
  const variant = profile ? resolveOnboardingVariant(profile, data?.athlete, resolvedArea) : null;

  return {
    userId,
    area: tourArea ?? null,
    profile,
    variant,
    destination,
    shouldSkipToDestination: isBlockedForArea(userId, profile, area, tourArea, isReplay),
    isReplay,
    isGuardianAnnotatorMini: false,
  };
}
