import type { LiveMatchCounters } from "@/core/scoring/live-tactical-insights";

export const baseMatch = {
  id: "design-test-match",
  format: "BEST_OF_3",
  player1: { id: "p1", name: "Player 1" },
  player2: { id: "p2", name: "Player 2" },
  initialServerId: "p1",
  courtType: "CLAY",
  sportType: "TENNIS",
  state: "IN_PROGRESS",
  version: 1,
  _count: { pointLog: 0 },
  scoreState: {
    sets: [],
    currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
    server: "player1",
    setsWon: { player1: 0, player2: 0 },
    isFinished: false,
    winner: null,
    startedAt: Date.now(),
    secondServe: false,
  },
};

export function createTimelineBaseProps() {
  return {
    fontScale: 1,
    elapsed: 0,
    isFinished: false,
    abandonCurrentSession: jest.fn().mockResolvedValue(undefined),
    onCloseTimeline: jest.fn(),
    matchId: "x",
    timelinePoints: [] as any[],
    player1Name: "P1",
    player2Name: "P2",
    onNavigateReport: jest.fn(),
    onNavigateDashboard: jest.fn(),
  };
}

export function createPlayAreaBaseProps(): any {
  return {
    match: baseMatch,
    effectiveScoreState: baseMatch.scoreState,
    suspendedSession: null,
    liveCounters: {
      totalPoints: 0, aces: 0, doubleFaults: 0, winners: 0,
      unforcedErrors: 0, forcedErrors: 0, netPoints: 0, breakPoints: 0,
      breakPointsConverted: 0, longestRally: 0, avgRallyLength: 0,
    },
    tacticalInsights: [],
    completedSetsCount: 0,
    p1IsServing: true,
    p2IsServing: false,
    isSetPoint: false,
    isBreakPoint: false,
    isMatchPoint: false,
    isTiebreak: false,
    isSuperTiebreak: false,
    winner: null,
    pointsHistory: [],
    scoreState: baseMatch.scoreState,
    isFinished: false,
    matchId: "x",
    onOpenSetSummary: jest.fn(),
    onPoint: jest.fn(),
    onSwipeUndo: jest.fn(),
    onNavigateReport: jest.fn(),
    onRegisterAndExit: jest.fn().mockResolvedValue(undefined),
  };
}

export const mockLiveCounters: LiveMatchCounters = {
  aces: { p1: 2, p2: 1 },
  doubleFaults: { p1: 1, p2: 0 },
  winners: { p1: 3, p2: 2 },
  breakPoints: {
    p1: { converted: 1, total: 2, pct: 50 },
    p2: { converted: 0, total: 1, pct: 0 },
  },
  breakPointsSaved: {
    p1: { saved: 1, total: 1, pct: 100 },
    p2: { saved: 1, total: 2, pct: 50 },
  },
  forcedErrors: { p1: 1, p2: 2 },
  unforcedErrors: { p1: 2, p2: 4 },
  totalPointsWon: { p1: 10, p2: 8 },
};

export const mockSetSummaryPoints: any[] = [
  {
    pointNumber: 1,
    setNumber: 1,
    gameNumber: 1,
    winner: "player1",
    server: "player1",
    scoreBefore: "0-0",
    scoreAfter: "15-0",
    tags: ["ACE"],
    rallyLength: 1,
    gamesScore: { player1: 6, player2: 4 },
  },
];

export function hasGrayClass(container: HTMLElement): boolean {
  return Array.from(container.querySelectorAll("[class]")).some((el) =>
    /bg-gray-[0-9]|border-gray-[0-9]/.test(el.getAttribute("class") ?? ""),
  );
}

export function hasSlateOrGrayClass(container: HTMLElement): boolean {
  return Array.from(container.querySelectorAll("[class]")).some((el) =>
    /(bg|text|border)-(gray|slate)-[0-9]/.test(el.getAttribute("class") ?? ""),
  );
}
