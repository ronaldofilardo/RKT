import { logger } from "@/lib/logger";
import { TIMEOUTS } from "@/lib/constants";
import { isSecondServePhase, buildFirstFaultDetail } from "./useScoringHandlers.serve-actions.logic";
import { withCourtZone } from "./court-zone.logic";
import type { ServeActionsDeps } from "./useScoringHandlers.serve-actions.types";
import type { CourtZone } from "@/core/scoring/rally.types";

type ServeAceActionsDeps = ServeActionsDeps & { cancelPendingDebounce: () => void };

export function createServeAceActions({
  match, serveErrorState, serverHelpers, modalService, applyPoint, debounceTimerRef,
  isProcessingRef, closeAll, clearFirstServeError, setServeStep, cancelPendingDebounce,
}: ServeAceActionsDeps) {
  const scheduleAce = (
    effect: string | undefined,
    direction: string | undefined,
    courtZone: CourtZone | undefined,
    courtSide: "deuce" | "ad" | undefined,
    logLabel: string,
  ) => {
    const isSecond = isSecondServePhase(serveErrorState);
    const rallyDetails = withCourtZone(modalService.createAceRallyDetails(effect, direction), courtZone);
    const firstFaultDetail = buildFirstFaultDetail(serveErrorState.firstServeError);
    isProcessingRef.current = true;
    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      isProcessingRef.current = false;
      applyPoint({
        winnerId: serverHelpers.getWinnerId(true),
        type: "ACE",
        serverId: serverHelpers.getServerId(),
        isFirstServe: !isSecond,
        isSecondServe: isSecond,
        timestamp: Date.now(),
        rallyDetails,
        rallyLength: 1,
        firstFaultDetail,
        ...(courtSide ? { courtSide } : {}),
      })
        .finally(() => { clearFirstServeError(); setServeStep("none"); })
        .catch((err: unknown) => logger.error(`[${logLabel}] Error processing ACE:`, err));
    }, TIMEOUTS.DEBOUNCE_MS);
  };

  const recordAceDirectly = (
    courtZone?: CourtZone, effect?: string, direction?: string, courtSide?: "deuce" | "ad",
  ) => {
    if (!match || isProcessingRef.current) return;
    cancelPendingDebounce();
    closeAll();
    scheduleAce(effect, direction, courtZone, courtSide, "recordAceDirectly");
  };

  const confirmServerEffect = (
    effect?: string, direction?: string, courtZone?: CourtZone, courtSide?: "deuce" | "ad",
  ) => {
    if (!match || isProcessingRef.current) return;
    cancelPendingDebounce();
    closeAll();
    scheduleAce(effect, direction, courtZone, courtSide, "confirmServerEffect");
  };

  return { recordAceDirectly, confirmServerEffect };
}
