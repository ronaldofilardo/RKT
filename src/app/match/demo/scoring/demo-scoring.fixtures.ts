import type { LiveMatchCounters } from '@/core/scoring/live-tactical-insights';
import type { RallySituacao, RallyTipo } from '@/core/scoring/rally.types';
import type { HowPointEnded, WhereWinner } from '@/components/scoring/usePointAnnotationFlow';
import type { DemoScoringState } from './demo-scoring.state';

const DEMO_PLAYER_1 = { id: 'demo-p1', name: 'Ana Silva', nickname: null };
const DEMO_PLAYER_2 = { id: 'demo-p2', name: 'Lucas Rocha', nickname: null };

export const DEMO_MATCH: any = {
  id: 'demo',
  matchType: 'SINGLES',
  format: 'BEST_OF_3',
  courtType: 'CLAY',
  status: 'IN_PROGRESS',
  player1: DEMO_PLAYER_1,
  player2: DEMO_PLAYER_2,
  player1Id: DEMO_PLAYER_1.id,
  player2Id: DEMO_PLAYER_2.id,
  player1Partner: null,
  player2Partner: null,
  tournamentName: 'Demo Interativa',
  round: 'Set 1',
  canShare: true,
};

export const DEMO_LIVE_COUNTERS: LiveMatchCounters = {
  aces: { p1: 2, p2: 1 },
  doubleFaults: { p1: 0, p2: 1 },
  winners: { p1: 5, p2: 3 },
  breakPoints: {
    p1: { converted: 1, total: 2, pct: 50 },
    p2: { converted: 0, total: 1, pct: 0 },
  },
  breakPointsSaved: {
    p1: { saved: 1, total: 1, pct: 100 },
    p2: { saved: 1, total: 2, pct: 50 },
  },
  forcedErrors: { p1: 3, p2: 4 },
  unforcedErrors: { p1: 2, p2: 3 },
  totalPointsWon: { p1: 14, p2: 10 },
};

const POINT_MAP = ['0', '15', '30', '40'] as const;

export function toDemoRealScoreState(demo: DemoScoringState): any {
  const isP1 = demo.server === 1;
  return {
    sets: [{ player1: demo.games1, player2: demo.games2 }],
    currentSet: 1,
    currentSetIndex: 0,
    currentGame: {
      player1: POINT_MAP[Math.min(demo.pts1, 3)],
      player2: POINT_MAP[Math.min(demo.pts2, 3)],
      isTiebreak: false,
      isDeuce: demo.pts1 >= 3 && demo.pts2 >= 3,
      advantage: null,
    },
    setsWon: { player1: 0, player2: 0 },
    server: isP1 ? 'player1' : 'player2',
    serverId: isP1 ? DEMO_PLAYER_1.id : DEMO_PLAYER_2.id,
    isFinished: false,
    winner: null,
    firstServeFault: demo.serveStep === 'second',
  };
}

const TIPO_MAP: Partial<Record<HowPointEnded, RallyTipo>> = {
  WINNER: 'winner',
  ERRO_FORCADO: 'erro_forcado',
  ERRO_NAO_FORCADO: 'erro_nao_forcado',
};

const SITUACAO_MAP: Record<WhereWinner, RallySituacao> = {
  devolvendo: 'devolucao',
  sacando: 'saque',
  fundo: 'fundo',
  voleio: 'rede',
  passando: 'passada',
};

export function toDemoRallyTipo(value: HowPointEnded | null): RallyTipo | undefined {
  return value ? TIPO_MAP[value] : undefined;
}

export function toDemoRallySituacao(value: WhereWinner | null): RallySituacao | undefined {
  return value ? SITUACAO_MAP[value] : undefined;
}
