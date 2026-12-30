import { buildFirstFaultDetail } from "./useScoringHandlers.serve-actions.logic";
import { withCourtZone } from "./court-zone.logic";
import type { ServeActionsDeps } from "./useScoringHandlers.serve-actions.types";
import type { CourtZone } from "@/core/scoring/rally.types";

type ServeFaultConfirmDeps = ServeActionsDeps & {
  cancelPendingDebounce: () => void;
};

export function createServeFaultConfirmActions({
  match,
  serveErrorState,
  serverHelpers,
  modalService,
  applyPoint,
  engineRef,
  isProcessingRef,
  debounceTimerRef,
  closeAll,
  setFirstServeError,
  clearFirstServeError,
  closeServeErrorModal,
  setServeStep,
  cancelPendingDebounce,
}: ServeFaultConfirmDeps) {
  const confirmServeError = (effect?: string, direction?: string, courtZone?: CourtZone) => {
    if (!match || !serveErrorState.pendingServeError || isProcessingRef.current)
      return;
    cancelPendingDebounce();

    if (serveErrorState.pendingServeError.serveStep === "first") {
      if (!engineRef.current) return;
      setFirstServeError({
        errorType: serveErrorState.pendingServeError.errorType,
        serveEffect: effect,
        direction,
        ...(courtZone ? { courtZone } : {}),
      });
      closeServeErrorModal();
      setServeStep("second");
      closeAll();
      return;
    }

    const rallyDetails = withCourtZone(
      modalService.createDoubleFaultRallyDetails(
        serveErrorState.pendingServeError.errorType,
        effect,
        direction,
      ),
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
      }).finally(() => {
        clearFirstServeError();
        closeServeErrorModal();
        setServeStep("none");
      });
    }, 50);
  };

  return { confirmServeError };
}
