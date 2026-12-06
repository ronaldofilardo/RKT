"use client";

import type { ScoringPageState } from "./useScoringPageState";
import type { ScoringPageHandlers } from "./useScoringPageEffects";
import type { ScoringPageDerived } from "./useScoringPageDerived";
import type { ScoringAnnotationFlow } from "./use-scoring-annotation-flow";
import { ShareSpectateModal } from "@/components/scoring/ShareSpectateModal";
import { ChangeServerModal } from "@/components/scoring/ChangeServerModal";
import { MatchPointConfirmModal } from "@/components/scoring/MatchPointConfirmModal";

interface ServeMatchPointModalProps {
  isOpen: boolean;
  winnerName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

interface MatchFlowModalsProps {
  state: ScoringPageState;
  handlers: ScoringPageHandlers;
  derived: ScoringPageDerived;
  match: NonNullable<ScoringPageState["match"]>;
  matchId: string;
  annotation: ScoringAnnotationFlow;
  serveMatchPointModal?: ServeMatchPointModalProps;
  isShareModalOpen?: boolean;
  onCloseShareModal?: () => void;
}

/**
 * Modais do fluxo ativo da partida: confirmação de match point (S4b),
 * troca de sacador e compartilhamento de transmissão.
 */
export function MatchFlowModals({
  state, handlers, derived, match, matchId, annotation,
  serveMatchPointModal, isShareModalOpen, onCloseShareModal,
}: MatchFlowModalsProps) {
  const handleSelectServer = async (serverId: string) => {
    if (!handlers.changeGameServer) return { success: true };
    const result = await handlers.changeGameServer(serverId);
    if (result.success && match.matchType !== "DOUBLES") {
      state.setIsSinglesServerLocked(true);
    }
    return result;
  };

  return (
    <>
      {/*
        S4b fix: o MatchPointConfirmModal do fluxo "pré-detalhes" (via selectWinnerFromCard)
        precisa estar fora do guard state.activeModal === "point-details", pois ele é aberto
        ANTES do modal de detalhes ser montado. Sem isso, o modal nunca aparece e o ponto
        trava sem ser registrado.
      */}
      {annotation?.matchPointConfirm?.isOpen &&
        annotation?.matchPointConfirm?.winnerSide &&
        state.activeModal !== "point-details" && (
          <MatchPointConfirmModal
            winnerName={
              annotation.matchPointConfirm.winnerSide === "player1"
                ? match.player1.name
                : match.player2.name
            }
            onCancel={() => annotation.closeMatchPointConfirm?.()}
            onConfirm={() => annotation.confirmMatchPoint?.()}
          />
        )}

      {serveMatchPointModal?.isOpen && (
        <MatchPointConfirmModal
          winnerName={serveMatchPointModal.winnerName}
          onCancel={serveMatchPointModal.onCancel}
          onConfirm={serveMatchPointModal.onConfirm}
        />
      )}

      {state.activeModal === "change-server" && (
        <ChangeServerModal
          isOpen={true}
          onClose={state.close}
          match={match}
          activeServerId={derived.activeServerId}
          onSelectServer={handleSelectServer}
        />
      )}

      {isShareModalOpen && (
        <ShareSpectateModal
          matchId={matchId}
          isOpen={isShareModalOpen}
          onClose={onCloseShareModal ?? (() => {})}
        />
      )}
    </>
  );
}
