/**
 * @jest-environment jsdom
 *
 * Characterization tests — Design Pattern (tokens telemetry-*)
 * Pages: ScoringPage, ScoringTimelineView, ScoringPlayArea
 */
import React from "react";
import { render } from "@testing-library/react";
import { baseMatch, createPlayAreaBaseProps, createTimelineBaseProps, hasGrayClass } from "./designPatternTestKit";

jest.mock("next/navigation", () => ({
  usePathname: () => "/match/design-test-match/scoring",
  useParams: () => ({ id: "design-test-match" }),
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/hooks/useOfflineSync", () => ({
  useOfflineSync: () => ({ enqueue: jest.fn(), isOnline: true, flush: jest.fn() }),
}));
jest.mock("@/hooks/useOfflineMatchSync", () => ({
  useOfflineMatchSync: () => ({ syncPendingMatches: jest.fn() }),
}));
jest.mock("@/components/Toast", () => ({ useToast: () => ({ toast: jest.fn() }) }));
jest.mock("@/hooks/useScoreboardUIState", () => ({
  useScoreboardUIState: () => ({
    state: { serveStep: "none", firstServeError: null },
    openServeErrorModal: jest.fn(),
    closeServeErrorModal: jest.fn(),
    setFirstServeError: jest.fn(),
    clearFirstServeError: jest.fn(),
    setServeStep: jest.fn(),
  }),
}));
jest.mock("@/hooks/useSessionManager", () => ({
  useSessionManager: () => ({ abandonCurrentSession: jest.fn(), openEditScoreModal: jest.fn() }),
}));
jest.mock("@/contexts/SessionContext", () => ({
  useSession: () => ({
    session: { pendingEditScore: null },
    restoreFromSessionStorage: jest.fn(),
    clearPendingEdit: jest.fn(),
    updateScore: jest.fn(),
  }),
}));
jest.mock("@/hooks/useModalStack", () => ({
  useModalStack: () => ({
    activeModal: null, modalParams: {}, open: jest.fn(), close: jest.fn(), closeAll: jest.fn(), replace: jest.fn(),
  }),
}));
jest.mock("@/components/scoring/MatchHeader", () => ({ MatchHeader: () => React.createElement("div", { "data-testid": "match-header" }) }));
jest.mock("@/components/scoring/PlayerCard", () => ({ PlayerCard: () => React.createElement("div", { "data-testid": "player-card" }) }));
jest.mock("@/components/scoring/ContextBadges", () => ({ ContextBadges: () => React.createElement("div") }));
jest.mock("@/components/scoring/ScoreboardCard", () => ({ ScoreboardCard: () => React.createElement("div") }));
jest.mock("@/components/scoring/ActionBar", () => ({ ActionBar: () => React.createElement("div", { "data-testid": "action-bar" }) }));
jest.mock("@/components/scoring/SetupModal", () => ({ SetupModal: () => React.createElement("div") }));
jest.mock("@/components/scoring/UndoConfirmModal", () => ({ UndoConfirmModal: () => React.createElement("div") }));
jest.mock("@/components/scoring/PointDetailsModal", () => ({ PointDetailsModal: () => React.createElement("div") }));
jest.mock("@/components/scoring/EditScoreModal", () => ({ EditScoreModal: () => React.createElement("div") }));
jest.mock("@/components/scoring/MatchTimelineView", () => ({ MatchTimelineView: () => React.createElement("div") }));
jest.mock("@/components/scoring/CourtBackground", () => ({ __esModule: true, default: () => React.createElement("div") }));
jest.mock("@/components/scoring/AnnotationSessionPanel", () => ({ AnnotationSessionPanel: () => React.createElement("div") }));
jest.mock("@/components/scoring/LiveCountersBar", () => ({ LiveCountersBar: () => React.createElement("div"), hasAnyLiveCounters: () => false }));
jest.mock("@/components/scoring/TacticalInsightBanner", () => ({ TacticalInsightBanner: () => React.createElement("div") }));
jest.mock("@/components/scoring/SetSummaryModal", () => ({ SetSummaryModal: () => React.createElement("div") }));
jest.mock("@/components/scoring/CommentModal", () => ({ CommentModal: () => React.createElement("div") }));

describe("ScoringPage - Design Pattern (telemetry tokens)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
    global.fetch = jest.fn(() => new Promise(() => {})) as jest.Mock;
  });

  it("NAO usa bg-gray-900 no container raiz (regressao visual)", async () => {
    const ScoringPage = (await import("../page")).default;
    const { container } = render(React.createElement(ScoringPage));
    expect(hasGrayClass(container)).toBe(false);
  });

  it("NAO usa bg-gray-800 em nenhum elemento durante loading (regressao visual)", async () => {
    const ScoringPage = (await import("../page")).default;
    const { container } = render(React.createElement(ScoringPage));
    expect(hasGrayClass(container)).toBe(false);
  });
});

describe("ScoringTimelineView - Design Pattern (telemetry tokens)", () => {
  const baseProps = createTimelineBaseProps();

  it("NAO usa classes bg-gray-* / border-gray-* em nenhum no", async () => {
    const { ScoringTimelineView } = await import("../ScoringTimelineView");
    const { container } = render(React.createElement(ScoringTimelineView, baseProps));
    expect(hasGrayClass(container)).toBe(false);
  });

  it("container raiz tem classe bg-telemetry-base", async () => {
    const { ScoringTimelineView } = await import("../ScoringTimelineView");
    const { container } = render(React.createElement(ScoringTimelineView, baseProps));
    expect((container.firstElementChild as HTMLElement).className).toContain("bg-telemetry-base");
  });

  it('botao Placar usa bg-telemetry-card e NAO usa bg-gray-*', async () => {
    const { ScoringTimelineView } = await import("../ScoringTimelineView");
    const { getByText } = render(React.createElement(ScoringTimelineView, baseProps));
    const btn = getByText(/Placar/);
    expect(btn.className).toContain("bg-telemetry-card");
    expect(btn.className).not.toMatch(/bg-gray-[0-9]/);
  });
});

describe("ScoringPlayArea - Design Pattern (telemetry tokens)", () => {
  const baseProps = createPlayAreaBaseProps();

  it("NAO usa classes bg-gray-* no container de jogo", async () => {
    const { ScoringPlayArea } = await import("../ScoringPlayArea");
    const { container } = render(React.createElement(ScoringPlayArea, baseProps));
    expect(hasGrayClass(container)).toBe(false);
  });

  it("banner de partida finalizada usa text-telemetry-text-muted (NAO text-gray-400)", async () => {
    const { ScoringPlayArea } = await import("../ScoringPlayArea");
    const { container } = render(
      React.createElement(ScoringPlayArea, {
        ...baseProps,
        isFinished: true,
        winner: "player1",
        scoreState: { ...baseMatch.scoreState, setsWon: { player1: 2, player2: 0 } },
      }),
    );
    const setsEl = Array.from(container.querySelectorAll("p")).find(
      (p) => p.textContent && /\d+ x \d+ sets/.test(p.textContent),
    );
    expect(setsEl).toBeTruthy();
    expect(setsEl?.className).toContain("text-telemetry-text-muted");
    expect(setsEl?.className).not.toContain("text-gray-400");
  });
});
