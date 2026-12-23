export type DemoSide = 1 | 2;

export interface DemoScoringState {
  games1: number;
  games2: number;
  pts1: number;
  pts2: number;
  server: DemoSide;
  serveStep: 'none' | 'second';
  lastEvent: string;
  history: Array<Omit<DemoScoringState, 'history'>>;
}

const POINT_LABELS = ['0', '15', '30', '40'] as const;

export function formatDemoPoint(points: number): string {
  return POINT_LABELS[Math.min(points, 3)];
}

export function createInitialDemoState(): DemoScoringState {
  return {
    games1: 2,
    games2: 1,
    pts1: 0,
    pts2: 0,
    server: 1,
    serveStep: 'none',
    lastEvent: 'Modo demonstração — nada é gravado.',
    history: [],
  };
}

function snapshot(state: DemoScoringState): Omit<DemoScoringState, 'history'> {
  return {
    games1: state.games1,
    games2: state.games2,
    pts1: state.pts1,
    pts2: state.pts2,
    server: state.server,
    serveStep: state.serveStep,
    lastEvent: state.lastEvent,
  };
}

export function awardDemoPoint(
  state: DemoScoringState,
  winner: DemoSide,
  label: string,
): DemoScoringState {
  const nextHistory = [...state.history, snapshot(state)];
  const currentPts = winner === 1 ? state.pts1 : state.pts2;
  if (currentPts >= 3) {
    return {
      games1: winner === 1 ? state.games1 + 1 : state.games1,
      games2: winner === 2 ? state.games2 + 1 : state.games2,
      pts1: 0,
      pts2: 0,
      server: state.server === 1 ? 2 : 1,
      serveStep: 'none',
      lastEvent: `${label} · Game Jogador ${winner}`,
      history: nextHistory,
    };
  }
  return {
    ...state,
    pts1: winner === 1 ? state.pts1 + 1 : state.pts1,
    pts2: winner === 2 ? state.pts2 + 1 : state.pts2,
    serveStep: 'none',
    lastEvent: label,
    history: nextHistory,
  };
}

export function recordDemoServeFault(
  state: DemoScoringState,
  kind: 'out' | 'net',
): DemoScoringState {
  if (state.serveStep === 'none') {
    return {
      ...state,
      serveStep: 'second',
      lastEvent: `Falta no 1º saque (${kind.toUpperCase()}) · 2º saque`,
      history: [...state.history, snapshot(state)],
    };
  }
  const receiver: DemoSide = state.server === 1 ? 2 : 1;
  return awardDemoPoint(state, receiver, `Dupla falta (${kind.toUpperCase()})`);
}

export function undoDemoState(state: DemoScoringState): DemoScoringState {
  const prev = state.history[state.history.length - 1];
  if (!prev) return state;
  return { ...prev, history: state.history.slice(0, -1) };
}
