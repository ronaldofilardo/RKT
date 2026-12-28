import type { usePointAnnotationFlow } from '@/components/scoring/usePointAnnotationFlow';
import type { ScoringPageDerived } from './use-scoring-page-chrome';
import { isMatchEndingPoint } from './scoring-point-checks.logic';

export function isMatchPointActive(derived: ScoringPageDerived, format?: string | null): boolean {
  if (!derived.isMatchPoint || !derived.effectiveScoreState || !format) return false;
  return (
    isMatchEndingPoint(derived.effectiveScoreState, 'player1', format) ||
    isMatchEndingPoint(derived.effectiveScoreState, 'player2', format)
  );
}

export function deriveAnnotationStepFlags(
  isActive: boolean,
  annotation: ReturnType<typeof usePointAnnotationFlow>,
  activeModal?: string | null,
) {
  return {
    isHowEnded: isActive && annotation.isHowEnded,
    isAceDetails: isActive && annotation.isAceDetails,
    isServeFault: isActive && annotation.isServeFault,
    isWhereWinner: isActive && annotation.isWhereWinner,
    isSelectWinner: isActive && annotation.isSelectWinner,
    isDetails: isActive && annotation.isDetails && activeModal === 'point-details',
  };
}
