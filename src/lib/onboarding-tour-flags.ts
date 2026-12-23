import type { OnboardingVariant } from './onboarding';

const GUARDIAN_ANNOTATOR_TOUR_PREFIX = 'rkt_guardian_annotator_tour_done_';
const ACTIVE_TOUR_SESSION_KEY = 'rkt_active_tour_session';

export interface ActiveTourState {
  variant: OnboardingVariant;
  stepIndex: number;
  returnTo: string;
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
