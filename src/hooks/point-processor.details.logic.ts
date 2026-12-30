import type { RallyDetailsWithAttribution } from "@/core/scoring/types";
import type { ConfirmPointDetailsDeps } from "./point-processor.types";
import { mapDetailFlowType, normalizeRallyLength, syncPointAudioNote } from "./point-processor-details-helpers.logic";

export function createConfirmPointDetails({
  match,
  modalParamsRef,
  serveErrorState,
  serverHelpers,
  closeAll,
  isProcessingRef,
  applyPoint,
  clearFirstServeError,
  setServeStep,
  uploadAudioNote,
  tokenRef,
  onAudioUploaded,
  setError,
}: ConfirmPointDetailsDeps) {
  return (
    details: RallyDetailsWithAttribution,
    audio?: { blob: Blob; durationMs: number },
    courtZone?: import("@/core/scoring/rally.types").CourtZone,
  ) => {
    const winnerSide = modalParamsRef.current.winner as "player1" | "player2";
    if (!winnerSide) {
      setError("Não foi possível identificar o vencedor do ponto. Tente novamente.");
      return;
    }
    if (!match || isProcessingRef.current) return;

    const firstFault = serveErrorState.firstServeError;
    const isSecondServe = serveErrorState.serveStep === "second" || firstFault !== null;
    const zone = courtZone;
    const firstFaultDetail = firstFault
      ? {
          errorType: firstFault.errorType,
          serveEffect: firstFault.serveEffect,
          direction: firstFault.direction,
          ...(firstFault.courtZone ? { courtZone: firstFault.courtZone } : {}),
        }
      : undefined;

    closeAll();
    applyPoint({
      winnerId: winnerSide === "player1" ? match.player1.id : match.player2.id,
      type: mapDetailFlowType(details.tipo),
      serverId: serverHelpers.getServerId(),
      isFirstServe: !isSecondServe,
      isSecondServe,
      timestamp: Date.now(),
      rallyDetails: zone ? { ...details, courtZone: zone } : details,
      rallyLength: normalizeRallyLength(details, modalParamsRef.current.rallyLength),
      firstFaultDetail,
      hitterId: details.hitterId,
      receiverId: details.receiverId,
    }).then((pointLogId) => {
      clearFirstServeError();
      setServeStep("none");
      if (audio) {
        void syncPointAudioNote({ matchId: match.id, pointLogId, audio, token: tokenRef.current, uploadAudioNote, onAudioUploaded, setError });
      }
    });
  };
}
