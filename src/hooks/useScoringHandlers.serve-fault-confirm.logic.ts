import { logger } from "@/lib/logger";
import { buildFirstFaultDetail } from "./useScoringHandlers.serve-actions.logic";
import { withCourtZone } from "./court-zone.logic";
import type { ServeActionsDeps } from "./useScoringHandlers.serve-actions.types";
import type { CourtZone } from "@/core/scoring/rally.types";

type ServeFaultConfirmDeps = ServeActionsDeps & { cancelPendingDebounce: () => void };

export function createServeFaultConfirmActions({
  match, serveErrorState, serverHelpers, modalService, applyPoint, engineRef,
  isProcessingRef, debounceTimerRef, closeAll, setFirstServeError, clearFirstServeError,
  closeServeErrorModal, setServeStep, cancelPendingDebounce,
}: ServeFaultConfirmDeps) {
  const confirmServeError = (
    effect?: string,
    direction?: string,
    courtZone?: CourtZone,
    courtSide?: "deuce" | "ad",
  ) => {
    if (!match || !serveErrorState.pendingServeError || isProcessingRef.current) return;
    cancelPendingDebounce();

    if (serveErrorState.pendingServeError.serveStep === "first") {
      if (!engineRef.current) return;
      const detail = {
        errorType: serveErrorState.pendingServeError.errorType,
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
      })).catch((err: unknown) => logger.error("[confirmServeError] Error persisting FAULT_FIRST:", err));
      return;
    }

    const rallyDetails = withCourtZone(
      modalService.createDoubleFaultRallyDetails(serveErrorState.pendingServeError.errorType, effect, direction),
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

  return { confirmServeError };
}
