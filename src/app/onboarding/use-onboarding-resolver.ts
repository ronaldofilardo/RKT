import { sanitizeNextRedirect } from '@/core/access/safe-redirect.logic';
import { homeForArea, type AreaCode } from '@/core/access/areas';
import { isAreaUrlsEnabled } from '@/lib/feature-flags';
import type { AuthMePayload } from '@/lib/auth-me-client';
import {
  onboardingProfileFor,
  onboardingProfileForArea,
  resolveOnboardingVariant,
  resolveUserOnboarded,
  type OnboardingProfile,
  type OnboardingVariant,
} from '@/lib/onboarding';

export interface ResolvedOnboarding {
  userId: string | null;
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

function shouldSkipOnboarding(
  userId: string | null,
  profile: OnboardingProfile | null,
  isReplay: boolean,
  onboardedAt?: string | null,
): boolean {
  if (!userId || !profile || isReplay) return false;
  return resolveUserOnboarded({ id: userId, onboardedAt });
}

export function resolveOnboardingFromMe(
  data: AuthMePayload | null,
  params: URLSearchParams,
): ResolvedOnboarding {
  const isReplay = params.get('replay') === '1';
  const isMini = params.get('mode') === 'guardian-annotator';
  const area = (data?.activeArea ?? null) as AreaCode | null;
  const inferredArea = findInferredArea(data);
  const destination = resolveDestination(params.get('next'), area ?? inferredArea);
  const userId = data?.user?.id ?? null;

  if (isMini) {
    return {
      userId,
      profile: 'RESPONSAVEL',
      variant: 'RESPONSAVEL_ANOTADOR',
      destination,
      shouldSkipToDestination: false,
      isReplay,
      isGuardianAnnotatorMini: true,
    };
  }

  const profile =
    onboardingProfileFor(area, params.get('perfil') ?? data?.user?.role) ??
    onboardingProfileForArea(inferredArea);
  const variant = profile ? resolveOnboardingVariant(profile, data?.athlete) : null;

  return {
    userId,
    profile,
    variant,
    destination,
    shouldSkipToDestination: shouldSkipOnboarding(userId, profile, isReplay, data?.user?.onboardedAt),
    isReplay,
    isGuardianAnnotatorMini: false,
  };
}
