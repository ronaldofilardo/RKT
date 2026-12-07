import type { PointFlow, PointDetails, ScoringState, ScoringEngineConfig } from './types';
import { getServingMemberId, getReceiverMemberId, courtSide } from './doubles';

function computeRallyLength(flow: PointFlow): number {
  if (flow.rallyLength !== undefined) return flow.rallyLength;
  if (flow.type === 'ACE' || flow.type === 'DOUBLE_FAULT') return 1;
  if (flow.rallyDetails?.situacao === 'devolucao') return 2;
  return 0;
}

function resolveIsSecondServe(flow: PointFlow, isSecondServeState: boolean): boolean {
  const fault = flow.firstFaultDetail;
  const hasFault = Boolean(fault && (fault.errorType || fault.serveEffect || fault.direction || Object.keys(fault).length > 0));
  return flow.type === 'DOUBLE_FAULT' || hasFault || flow.isSecondServe === true || flow.isFirstServe === false || isSecondServeState;
}

function resolveDoublesActors(flow: PointFlow, state: ScoringState, doubles: NonNullable<ScoringEngineConfig['doubles']>) {
  const serverId = flow.serverId || getServingMemberId(state, doubles);
  const courtSideValue = flow.courtSide || courtSide(state);
  const receiverId = flow.receiverId || getReceiverMemberId(state, doubles, flow.receiverId);
  let hitterId = flow.hitterId;
  if (!hitterId) {
    if (flow.type === 'ACE' || flow.type === 'DOUBLE_FAULT') hitterId = serverId;
    else if (flow.type !== 'UNFORCED_ERROR' && flow.type !== 'FORCED_ERROR') hitterId = flow.winnerId;
  }
  return { serverId, receiverId, courtSideValue, hitterId };
}

export function buildPointDetails(
  flow: PointFlow,
  state: ScoringState,
  config: ScoringEngineConfig,
  isSecondServeState = false,
  winnerSide?: 'player1' | 'player2',
): PointDetails {
  const isSecondServe = resolveIsSecondServe(flow, isSecondServeState);
  const actors = config.doubles
    ? resolveDoublesActors(flow, state, config.doubles)
    : { serverId: flow.serverId, receiverId: flow.receiverId, courtSideValue: flow.courtSide, hitterId: flow.hitterId };

  return {
    winnerId: flow.winnerId,
    ...(winnerSide ? { winnerSide } : {}),
    type: (flow.type as PointDetails['type']) || 'WINNER',
    isFirstServe: !isSecondServe,
    isSecondServe,
    serverId: actors.serverId,
    timestamp: flow.timestamp ?? Date.now(),
    rallyDetails: flow.rallyDetails ?? null,
    rallyLength: computeRallyLength(flow),
    firstFaultDetail: flow.firstFaultDetail ?? null,
    ...(actors.receiverId !== undefined ? { receiverId: actors.receiverId } : {}),
    ...(actors.courtSideValue !== undefined ? { courtSide: actors.courtSideValue } : {}),
    ...(actors.hitterId !== undefined ? { hitterId: actors.hitterId } : {}),
  };
}
