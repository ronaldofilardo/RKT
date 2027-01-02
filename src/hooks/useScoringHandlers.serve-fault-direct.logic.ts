import { logger } from "@/lib/logger";
import { buildFirstFaultDetail } from "./useScoringHandlers.serve-actions.logic";
import { withCourtZone } from "./court-zone.logic";
import type { ServeActionsDeps } from "./useScoringHandlers.serve-actions.types";
import type { CourtZone } from "@/core/scoring/rally.types";

type ServeFaultDirectDeps = ServeActionsDeps & { cancelPendingDebounce: () => void };

export function createServeFaultDirectActions({
  match, serveErrorState, serverHelpers, modalService, applyPoint, engineRef,
  isProcessingRef, debounceTimerRef, closeAll, setFirstServeError, clearFirstServeError,
  openServeErrorModal, closeServeErrorModal, setServeStep, cancelPendingDebounce,
}: ServeFaultDirectDeps) {
  const recordDirectServeError = (
    errorType: "out" | "net",
    step: "first" | "second",
    courtZone?: CourtZone,
    effect?: string,
    direction?: string,
    courtSide?: "deuce" | "ad",
  ) => {
    if (!match || isProcessingRef.current) return;
    cancelPendingDebounce();
    openServeErrorModal(errorType, step);

    if (step === "first") {
      if (!engineRef.current) return;
      const detail = {
        errorType,
        serveEffect: effect,
        direction,
        ...(courtZone ? { courtZone } : {}),
      };
      setFirstServeError(detail);
      closeServeErrorModal();
      setServeStep("second");
      closeAll();
      const serverId = serverHelpers.getServerId();
      void Promise.resolve(applyPoint({
        winnerId: serverId,
        type: "FAULT_FIRST",
        serverId,
        timestamp: Date.now(),
        isFirstServe: true,
        isSecondServe: false,
        firstFault: true,
        firstFaultDetail: detail,
        rallyLength: 0,
        ...(courtSide ? { courtSide } : {}),
      })).catch((err: unknown) => logger.error("[recordDirectServeError] Error persisting FAULT_FIRST:", err));
      return;
    }

    const rallyDetails = withCourtZone(
      modalService.createDoubleFaultRallyDetails(errorType, effect, direction),
      courtZone,
    );
    const firstFaultDetail = buildFirstFaultDetail(serveErrorState.firstServeError);
    closeAll();
    isProcessingRef.current = true;

    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      isProcessingRef.current = false;
      applyPoint({
        winnerId: serverHelpers.getWinnerId(false),
        type: "DOUBLE_FAULT",
        serverId: serverHelpers.getServerId(),
        timestamp: Date.now(),
        rallyDetails,
        rallyLength: 1,
        isFirstServe: false,
        isSecondServe: true,
        firstFaultDetail,
        ...(courtSide ? { courtSide } : {}),
      }).finally(() => {
        clearFirstServeError();
        closeServeErrorModal();
        setServeStep("none");
      });
    }, 50);
  };

  return { recordDirectServeError };
}
