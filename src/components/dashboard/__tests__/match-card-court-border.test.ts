import { buildMatchCardViewModel } from '../match-card-view-model.logic';
import type { DashboardMatchPayload } from '../match-card-types';

function makeData(isFinished = false) {
  return {
    isFinished,
    isLiveOrSuspended: !isFinished,
    paddedSets: [{ player1: 0, player2: 0 }],
    displayedSets: [{ player1: 0, player2: 0 }],
    setsWonP1: 0,
    setsWonP2: 0,
    isCurrentSetMT: false,
  } as unknown as Parameters<typeof buildMatchCardViewModel>[0]['d'];
}

function makeMatch(courtType?: string): DashboardMatchPayload {
  return {
    id: 'm1',
    state: 'IN_PROGRESS',
    format: 'BEST_OF_3',
    courtType,
    player1: { id: 'p1', name: 'Ana Silva' },
    player2: { id: 'p2', name: 'Bia Lima' },
  } as DashboardMatchPayload;
}

describe('buildMatchCardViewModel — borda lateral literal de piso', () => {
  test.each([
    ['CLAY', 'border-l-4 border-telemetry-court-clay'],
    ['GRASS', 'border-l-4 border-telemetry-court-grass'],
    ['HARD', 'border-l-4 border-telemetry-court-hard'],
    ['UNKNOWN', 'border-l-4 border-telemetry-court-hard'],
    [undefined, 'border-l-4 border-telemetry-court-hard'],
  ])('courtType=%s retorna %s', (courtType, expected) => {
    const vm = buildMatchCardViewModel({ match: makeMatch(courtType), d: makeData(false) });
    expect(vm.courtBorderClass).toBe(expected);
  });
});
