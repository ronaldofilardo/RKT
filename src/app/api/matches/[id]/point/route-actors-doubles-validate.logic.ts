import type { PointFlowInput } from '@/schemas/contracts';
import type { ScoringState } from '@/core/scoring/types';
import { sideOfPlayer } from '@/core/scoring/doubles';
import type { buildEngineConfig } from '@/core/scoring/engine-config';
import { TransactionError } from './route.logic';

type DoublesConfig = NonNullable<ReturnType<typeof buildEngineConfig>['doubles']>;

export function validateDoublesPointParticipants(params: {
  data: PointFlowInput;
  prePointState: ScoringState;
  doubles: DoublesConfig;
  allMembers: string[];
  isDecidingNoAd: boolean;
}): void {
  const { data, prePointState, doubles, allMembers, isDecidingNoAd } = params;
  const winnerSide = sideOfPlayer(doubles, data.winnerId);
  if (!winnerSide) {
    throw new TransactionError('Jogador vencedor inválido para esta partida', 400, 'INVALID_WINNER');
  }
  const serverSide = prePointState.server;
  if (data.type === 'DOUBLE_FAULT' && winnerSide === serverSide) {
    throw new TransactionError('Em um double fault, o vencedor do ponto deve ser o receptor, não o sacador', 400, 'DF_WINNER_MUST_BE_RECEIVER');
  }
  if (data.type === 'ACE' && winnerSide !== serverSide) {
    throw new TransactionError('Em um ace, o vencedor do ponto deve ser o sacador', 400, 'ACE_WINNER_MUST_BE_SERVER');
  }
  if (data.hitterId && !allMembers.includes(data.hitterId)) {
    throw new TransactionError('hitterId deve ser um dos atletas da partida', 400, 'INVALID_HITTER');
  }
  if (data.receiverId && isDecidingNoAd) {
    const receivingSide = serverSide === 'player1' ? 'player2' : 'player1';
    if (!doubles.members[receivingSide].includes(data.receiverId)) {
      throw new TransactionError('receiverId deve pertencer à dupla recebedora', 400, 'INVALID_RECEIVER');
    }
  }
}
