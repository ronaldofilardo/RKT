import type { ScoringPageState } from "./useScoringPageState";
import type { ScoringPageDerived } from "./useScoringPageDerived.types";

export function resolveIsSetupNeeded(
  state: ScoringPageState,
  effectiveScoreState: ScoringPageDerived["effectiveScoreState"],
): boolean {
  const { match, activeModal, setupLoading, engineRef } = state;
  if (activeModal === "setup" || setupLoading) return true;
  if (!match?.initialServerId || match?.state === "SCHEDULED") return true;
  return !engineRef?.current && !effectiveScoreState;
}
