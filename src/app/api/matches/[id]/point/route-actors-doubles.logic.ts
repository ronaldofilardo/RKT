import type { PointFlowInput } from '@/schemas/contracts';
import type { ScoringState, TennisFormat } from '@/core/scoring/types';
import { logger } from '@/lib/logger';
import { getServingMemberId, courtSide, getReceiverMemberId, isNoAdDecidingPoint } from '@/core/scoring/doubles';
import { buildEngineConfig } from '@/core/scoring/engine-config';
import { TransactionError } from './route.logic';
import { validateDoublesPointParticipants } from './route-actors-doubles-validate.logic';

type EngineConfig = ReturnType<typeof buildEngineConfig>;

export interface DoublesActorsInput {
  matchId: string;
  match: {
    player1Id: string;
    player1PartnerId: string | null;
    player2Id: string;
    player2PartnerId: string | null;
    format: string;
  };
  data: PointFlowInput;
  prePointState: ScoringState;
  engineConfig: EngineConfig;
}

export interface DoublesActors {
  finalServerId: string;
  calculatedReceiverId: string | undefined;
  calculatedCourtSide: PointFlowInput['courtSide'];
  finalHitterId: string | undefined;
}

export function resolveDoublesActors(input: DoublesActorsInput): DoublesActors {
  const { matchId, match, data, prePointState, engineConfig } = input;
  if (!engineConfig.doubles) {
    throw new TransactionError('Configuração de duplas ausente na partida', 400, 'DOUBLES_CONFIG_MISSING');
  }

  const finalServerId = getServingMemberId(prePointState, engineConfig.doubles);
  const calculatedCourtSide = courtSide(prePointState);
  const isDecidingNoAd = isNoAdDecidingPoint(prePointState, match.format as TennisFormat);
  const calculatedReceiverId = getReceiverMemberId(
    prePointState, engineConfig.doubles, isDecidingNoAd ? data.receiverId : undefined,
  );

  if (data.serverId && data.serverId !== finalServerId) {
    logger.warn({
      message: '[POST /point doubles] client serverId diverged from server calculation, using server value',
      clientServerId: data.serverId, calculatedServerId: finalServerId, matchId,
    });
  }

  const allMembers = [match.player1Id, match.player1PartnerId, match.player2Id, match.player2PartnerId].filter(Boolean) as string[];
  validateDoublesPointParticipants({ data, prePointState, doubles: engineConfig.doubles, allMembers, isDecidingNoAd });

  const finalHitterId = data.type === 'ACE' || data.type === 'DOUBLE_FAULT' ? finalServerId : data.hitterId;
  return { finalServerId, calculatedReceiverId, calculatedCourtSide, finalHitterId };
}
