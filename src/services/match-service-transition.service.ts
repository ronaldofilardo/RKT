import { prisma } from "@/lib/prisma";
import type { MatchState, MatchFormat } from "@/schemas/contracts";
import { logger } from "@/lib/logger";
import { getPrismaErrorCode } from "@/lib/errors";
import { validateTransitionState } from "./matchValidator";
import { recordMatchAudit } from "./match-audit.service";
import {
  recordScoreEditSegment, buildTransitionUpdateData, buildManualEditScoreState,
} from "./match-service-operations.logic";
import { pruneDoublesSetupChanges } from "./match-service-doubles.logic";
import { voidPointLogSegment } from "./match-service-voidpoint.logic";

export async function transitionMatchState(
  id: string, newState: MatchState, initialServerId?: string, scoreState?: unknown,
  options?: {
    doublesSetup?: unknown; allowScoreEdit?: boolean; expectedVersion?: number;
    isManualScoreEdit?: boolean; editedByUserId?: string; note?: string;
    voidPointLogId?: string; voidedByUserId?: string; voidReason?: string;
    voidLastPoint?: boolean; isUndo?: boolean;
  },
) {
  const match = await prisma.match.findFirst({
    where: { id },
    select: {
      id: true, format: true, matchType: true, player1Id: true, player2Id: true,
      player1PartnerId: true, player2PartnerId: true, initialServerId: true,
      scoreState: true, state: true, doublesSetup: true, startedAt: true, scheduledAt: true, version: true,
    },
  });
  if (!match) return null;

  const validation = validateTransitionState(
    {
      format: match.format as MatchFormat, matchType: match.matchType,
      player1Id: match.player1Id, player2Id: match.player2Id,
      player1PartnerId: match.player1PartnerId, player2PartnerId: match.player2PartnerId,
      initialServerId: match.initialServerId, scoreState: match.scoreState,
      state: match.state, doublesSetup: match.doublesSetup,
    },
    newState, scoreState, { ...options, isUndo: options?.isUndo },
  );
  if (!validation.valid) return { error: validation.error } as const;

  const expectedVersion = options?.expectedVersion ?? match.version;
  const whereClause = expectedVersion !== undefined ? { id, version: expectedVersion } : { id };
  let editedSeq: number | null = null;

  try {
    const updated = await prisma.$transaction(async (tx) => {
      editedSeq = await recordScoreEditSegment(tx, id, options, match.scoreState, scoreState);
      await voidPointLogSegment(tx, id, options ?? {});

      const resolvedScoreState = options?.isManualScoreEdit && scoreState
        ? (typeof scoreState === 'object' && scoreState !== null && 'state' in scoreState ? scoreState : buildManualEditScoreState(scoreState))
        : scoreState;
      const updateData = buildTransitionUpdateData(newState, initialServerId, resolvedScoreState, match, options?.doublesSetup);

      if (options?.isUndo && match.matchType === 'DOUBLES' && match.doublesSetup) {
        try {
          const prunedSetup = pruneDoublesSetupChanges(match.doublesSetup, scoreState);
          if (prunedSetup) updateData.doublesSetup = prunedSetup;
        } catch (e) {
          logger.warn('[transitionMatchState] Falha ao ajustar doublesSetup.changes no undo:', e);
        }
      }

      return tx.match.update({ where: whereClause, data: updateData });
    }, { maxWait: 5000, timeout: 15000 });

    if (editedSeq !== null) {
      void recordMatchAudit({
        action: 'SCORE_EDITED', matchId: id, actorUserId: options?.editedByUserId ?? null,
        meta: { note: options?.note ?? null, sequenceAtEdit: editedSeq, hasPreviousState: Boolean(match.scoreState) },
      }).catch(() => {});
    }
    return updated;
  } catch (error) {
    if (getPrismaErrorCode(error) === 'P2025') return { error: 'VERSION_CONFLICT' } as const;
    throw error;
  }
}
