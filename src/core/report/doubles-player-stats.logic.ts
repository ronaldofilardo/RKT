import type { TimelinePoint } from '@/core/scoring/types';
import { isFirstServePoint } from './serve-stats';

export interface DoublesPlayerMetrics {
  playerId: string;
  playerName: string;
  team: 'PLAYER_1' | 'PLAYER_2';
  servicePoints: number;
  firstServesIn: number;
  aces: number;
  doubleFaults: number;
  servicePointsWon: number;
  winners: number;
  unforcedErrors: number;
  forcedErrors: number;
  netPointsWon: number;
  deuceSidePointsWon: number;
  adSidePointsWon: number;
}

const NET_STROKES = new Set(['vfh', 'vbh', 'smash', 'approach_fh', 'approach_bh']);

function isNetShot(p: TimelinePoint): boolean {
  return p.rallyDetails?.situacao === 'rede' || NET_STROKES.has(p.rallyDetails?.golpe ?? '');
}

function accumulateServiceMetrics(m: DoublesPlayerMetrics, p: TimelinePoint, isTeamWin: boolean): void {
  m.servicePoints++;
  if (p.type === 'ACE') m.aces++;
  if (p.type === 'DOUBLE_FAULT') m.doubleFaults++;
  if (isFirstServePoint(p)) m.firstServesIn++;
  if (isTeamWin) m.servicePointsWon++;
}

function accumulateHitterMetrics(m: DoublesPlayerMetrics, p: TimelinePoint, isTeamWin: boolean): void {
  const tipo = p.rallyDetails?.tipo;
  if (isTeamWin && (p.type === 'WINNER' || tipo === 'winner')) m.winners++;
  if (!isTeamWin && (p.type === 'UNFORCED_ERROR' || tipo === 'erro_nao_forcado')) m.unforcedErrors++;
  if (!isTeamWin && (p.type === 'FORCED_ERROR' || tipo === 'erro_forcado')) m.forcedErrors++;
  if (isTeamWin && isNetShot(p)) m.netPointsWon++;
}

export function computeDoublesPlayerStats(
  points: TimelinePoint[],
  player: { id: string; name: string },
  team: 'PLAYER_1' | 'PLAYER_2',
): DoublesPlayerMetrics {
  const m: DoublesPlayerMetrics = {
    playerId: player.id, playerName: player.name, team,
    servicePoints: 0, firstServesIn: 0, aces: 0, doubleFaults: 0, servicePointsWon: 0,
    winners: 0, unforcedErrors: 0, forcedErrors: 0, netPointsWon: 0, deuceSidePointsWon: 0, adSidePointsWon: 0,
  };

  for (const p of points) {
    const isTeamWin = p.winner === team;
    if (p.serverId === player.id) accumulateServiceMetrics(m, p, isTeamWin);
    if (p.hitterId === player.id) accumulateHitterMetrics(m, p, isTeamWin);
    if (isTeamWin && p.courtSide && (p.hitterId === player.id || p.serverId === player.id)) {
      if (p.courtSide === 'deuce') m.deuceSidePointsWon++;
      else if (p.courtSide === 'ad') m.adSidePointsWon++;
    }
  }
  return m;
}
