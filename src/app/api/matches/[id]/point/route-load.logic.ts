import type { Prisma } from '@prisma/client';
import { logger } from '@/lib/logger';
import type { ScoringState } from '@/core/scoring/types';
import { TransactionError, validateMatchAnnotatorPermission } from './route.logic';
import { resolveCtAccessLevel } from '@/services/ct-billing-guard';

export interface PointTransactionResult {
  scoreState: ScoringState;
  version: number;
  pointLogId: string;
  sequenceNumber?: number;
}

export interface PointActorFinals {
  finalServerId: string;
  calculatedReceiverId: string | undefined;
  calculatedCourtSide: import('@/schemas/contracts').PointFlowInput['courtSide'];
  finalHitterId: string | undefined;
}

export type LoadedPointMatch = NonNullable<Awaited<ReturnType<typeof findMatchWithPlayers>>>;

async function findMatchWithPlayers(tx: Prisma.TransactionClient, id: string) {
  return tx.match.findFirst({
    where: { id },
    select: {
      id: true, format: true, state: true, matchType: true,
      player1Id: true, player2Id: true, player1PartnerId: true, player2PartnerId: true,
      initialServerId: true, scoreState: true, doublesSetup: true, version: true,
      startedAt: true, createdAt: true, createdByUserId: true,
      openForAnnotation: true, isTemplate: true, ctId: true,
    },
  });
}

export type LoadPointMatchResult =
  | { kind: 'existing'; result: PointTransactionResult }
  | { kind: 'match'; match: LoadedPointMatch };

export async function loadMatchForPoint(
  tx: Prisma.TransactionClient,
  id: string,
  clientEventId: string | undefined,
  userId: string | undefined,
  userRole: string | undefined,
  actorPlayerId: string | null = null,
): Promise<LoadPointMatchResult> {
  const match = await findMatchWithPlayers(tx, id);

  if (!match) {
    logger.point.matchNotFound(id);
    throw new TransactionError('Partida não encontrada', 404, 'MATCH_NOT_FOUND');
  }

  await validateMatchAnnotatorPermission(match, id, userId, userRole, tx, actorPlayerId);

  // Consultas sequenciais no mesmo `tx` (evita concorrência sobre uma única conexão de transação Prisma).
  const accessLevel = match.ctId ? await resolveCtAccessLevel(match.ctId, tx) : null;
  const existingPoint = clientEventId
    ? await tx.pointLog.findFirst({ where: { matchId: id, clientEventId }, select: { id: true, sequenceNumber: true } })
    : null;

  if (accessLevel === 'READ_ONLY') {
    throw new TransactionError(
      'Clube em modo consulta. Assine para continuar anotando.',
      403,
      'READ_ONLY_MODE',
    );
  }

  if (existingPoint) {
    const rawState = match.scoreState as { state?: ScoringState } | null;
    const unwrappedState = rawState && typeof rawState === 'object' && 'state' in rawState && rawState.state
      ? rawState.state
      : (match.scoreState as unknown as ScoringState);
    return {
      kind: 'existing',
      result: {
        scoreState: unwrappedState,
        version: match.version,
        pointLogId: existingPoint.id,
        sequenceNumber: existingPoint.sequenceNumber ?? undefined,
      },
    };
  }

  if (match.state !== 'IN_PROGRESS') {
    logger.point.matchNotInProgress(match.state);
    throw new TransactionError('Partida não está em andamento', 422, 'MATCH_NOT_IN_PROGRESS');
  }

  if (!match.initialServerId) {
    logger.point.noInitialServer();
    throw new TransactionError('Defina o primeiro sacador antes de pontuar', 422, 'MATCH_NOT_STARTED');
  }

  return { kind: 'match', match };
}
