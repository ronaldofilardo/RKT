"use client";

import { useState } from "react";
import { PointDetailsModal } from "@/components/scoring/PointDetailsModal";
import { MatchPointConfirmModal } from "@/components/scoring/MatchPointConfirmModal";
import type { ScoringPageState } from "./useScoringPageState";
import type { ScoringPageHandlers } from "./useScoringPageEffects";
import type { ScoringPageDerived } from "./useScoringPageDerived";
import type { ScoringAnnotationFlow } from "./use-scoring-annotation-flow";
import { isNoAdDecidingPoint } from "@/core/scoring/doubles";
import { isMatchEndingPoint } from "./scoring-point-checks.logic";
import type { TennisFormat, RallyDetailsWithAttribution } from "@/core/scoring/types";

interface PointDetailsModalBlockProps {
  state: ScoringPageState;
  handlers: ScoringPageHandlers;
  derived: ScoringPageDerived;
  match: NonNullable<ScoringPageState["match"]>;
  annotation: ScoringAnnotationFlow;
}

export function PointDetailsModalBlock({
  state,
  handlers,
  derived,
  match,
  annotation,
}: PointDetailsModalBlockProps) {
  const winner = (annotation?.flow?.winner ?? (state.modalParams as any)?.winner ?? 'player1') as 'player1' | 'player2';
  const [pendingConfirm, setPendingConfirm] = useState<{
    details: RallyDetailsWithAttribution;
    audio?: { blob: Blob; durationMs: number };
    courtZone?: import('@/core/scoring/rally.types').CourtZone;
  } | null>(null);

  const handleConfirm = (details: RallyDetailsWithAttribution, audio?: { blob: Blob; durationMs: number }) => {
    const courtZone = annotation?.flow?.courtZone ?? undefined;
    const isEnding = derived.effectiveScoreState
      ? isMatchEndingPoint(derived.effectiveScoreState, winner, match.format)
      : false;
    if (isEnding) {
      setPendingConfirm({ details, audio, courtZone });
    } else {
      handlers.confirmPointDetails(details, audio, courtZone);
    }
  };

  return (
    <>
      <PointDetailsModal
        winnerPlayerSide={winner}
        currentServer={derived.effectiveScoreState?.server ?? "player1"}
        player1Name={match.player1.name}
        player2Name={match.player2.name}
        fontScale={state.fontScale}
        onConfirm={handleConfirm}
        onCancel={() => {
          annotation?.cancelAnnotation?.();
          state.toast({ type: 'info', message: 'Ponto não registrado' });
        }}
        doubles={
          match.matchType === "DOUBLES"
            ? {
                player1: match.player1,
                player1Partner: match.player1Partner,
                player2: match.player2,
                player2Partner: match.player2Partner,
                activeServerId: derived.activeServerId,
                activeReceiverId: derived.activeReceiverId,
                isDecidingPoint: derived.effectiveScoreState
                  ? isNoAdDecidingPoint(derived.effectiveScoreState, match.format as TennisFormat)
                  : false,
              }
            : undefined
        }
        howEnded={annotation?.tipo}
        whereWinner={annotation?.situacao}
        initialSubtipo2={annotation?.flow?.errorOutcome ?? undefined}
        disableKeyboard={Boolean(pendingConfirm)}
      />
      {pendingConfirm && (
        <MatchPointConfirmModal
          winnerName={winner === 'player1' ? match.player1.name : match.player2.name}
          onCancel={() => setPendingConfirm(null)}
          onConfirm={() => {
            const { details, audio, courtZone } = pendingConfirm;
            setPendingConfirm(null);
            handlers.confirmPointDetails(details, audio, courtZone);
          }}
        />
      )}
    </>
  );
}
