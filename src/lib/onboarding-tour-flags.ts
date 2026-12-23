import type { OnboardingVariant } from './onboarding';

const GUARDIAN_ANNOTATOR_TOUR_PREFIX = 'rkt_guardian_annotator_tour_done_';
const AREA_TOUR_DISMISSED_PREFIX = 'rkt_tour_dismissed_';
const AREA_TOUR_SESSION_PREFIX = 'rkt_tour_session_';
const ACTIVE_TOUR_SESSION_KEY = 'rkt_active_tour_session';
const EXCLUDED_AREAS = new Set(['ADMIN', 'SUPORTE']);

export interface ActiveTourState {
  variant: OnboardingVariant;
  stepIndex: number;
  returnTo: string;
}

export function areaTourDismissedKey(userId: string, area: string): string {
  return `${AREA_TOUR_DISMISSED_PREFIX}${area.toUpperCase()}_${userId}`;
}

export function areaTourSessionKey(userId: string, area: string): string {
  return `${AREA_TOUR_SESSION_PREFIX}${area.toUpperCase()}_${userId}`;
}

export function isAreaTourDismissed(userId: string, area: string): boolean {
  if (typeof window === 'undefined') return true;
  try { return window.localStorage.getItem(areaTourDismissedKey(userId, area)) === '1'; } catch { return true; }
}

export function markAreaTourDismissed(userId: string, area: string): void {
  try { window.localStorage.setItem(areaTourDismissedKey(userId, area), '1'); } catch {}
}

export function isAreaTourSkippedSession(userId: string, area: string): boolean {
  if (typeof window === 'undefined') return false;
  try { return window.sessionStorage.getItem(areaTourSessionKey(userId, area)) === '1'; } catch { return false; }
}

export function markAreaTourSkippedSession(userId: string, area: string): void {
  try { window.sessionStorage.setItem(areaTourSessionKey(userId, area), '1'); } catch {}
}

export function shouldShowAreaTour(userId?: string | null, area?: string | null): boolean {
  if (!userId || !area) return false;
  const normalized = area.toUpperCase();
  if (EXCLUDED_AREAS.has(normalized)) return false;
  if (isAreaTourDismissed(userId, normalized)) return false;
  if (isAreaTourSkippedSession(userId, normalized)) return false;
  return true;
}

export function guardianAnnotatorTourKey(userId: string): string {
  return `${GUARDIAN_ANNOTATOR_TOUR_PREFIX}${userId}`;
}

export function isGuardianAnnotatorTourDone(userId: string): boolean {
  if (typeof window === 'undefined') return true;
  try { return window.localStorage.getItem(guardianAnnotatorTourKey(userId)) === '1'; } catch { return true; }
}

export function markGuardianAnnotatorTourDone(userId: string): void {
  try { window.localStorage.setItem(guardianAnnotatorTourKey(userId), '1'); } catch {}
}

export function readActiveTourSession(): ActiveTourState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_TOUR_SESSION_KEY);
    return raw ? (JSON.parse(raw) as ActiveTourState) : null;
  } catch {
    return null;
  }
}

export function saveActiveTourSession(state: ActiveTourState): void {
  try { window.sessionStorage.setItem(ACTIVE_TOUR_SESSION_KEY, JSON.stringify(state)); } catch {}
}

export function clearActiveTourSession(): void {
  try { window.sessionStorage.removeItem(ACTIVE_TOUR_SESSION_KEY); } catch {}
}
