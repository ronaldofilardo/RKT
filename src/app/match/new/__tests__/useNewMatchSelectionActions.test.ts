/**
 * @jest-environment jsdom
 */
import { renderHook, act } from '@testing-library/react';
import { useNewMatchSelectionActions } from '../useNewMatchSelectionActions';
import { startMatch } from '../start-match.logic';

jest.mock('../start-match.logic', () => ({ startMatch: jest.fn().mockResolvedValue(undefined) }));
jest.mock('next/navigation', () => ({ usePathname: () => '/clube/treinador/match/new' }));

describe('useNewMatchSelectionActions - início em simples e duplas', () => {
  const buildState = () => ({
    setTournamentName: jest.fn(), setShowTournamentDropdown: jest.fn(), setNewAthleteFor: jest.fn(),
    setShowNewAthleteModal: jest.fn(), setSelectedP1: jest.fn(), setPlayer1DropdownOpen: jest.fn(),
    setSelectedP2: jest.fn(), setPlayer2DropdownOpen: jest.fn(), setSelectedP1Partner: jest.fn(),
    setPlayer1PartnerDropdownOpen: jest.fn(), setSelectedP2Partner: jest.fn(), setPlayer2PartnerDropdownOpen: jest.fn(),
    newAthleteFor: null, setShowServerModal: jest.fn(), createdMatchId: 'match-123',
    setStartingMatch: jest.fn(), setCreatedMatchId: jest.fn(), setAthletes: jest.fn(), setFollowedPlayerIds: jest.fn(),
  });

  beforeEach(() => jest.clearAllMocks());

  it('inicia partida de simples fechando modal e navegando com prefixo da área', async () => {
    const state = buildState();
    const router = { push: jest.fn() } as any;
    const { result } = renderHook(() => useNewMatchSelectionActions(state, router, jest.fn()));
    await act(async () => { await result.current.selectServingPlayer('p1'); });
    expect(startMatch).toHaveBeenCalledWith('match-123', 'p1', undefined);
    expect(state.setShowServerModal).toHaveBeenCalledWith(false);
    expect(router.push).toHaveBeenCalledWith('/clube/treinador/match/match-123/scoring');
  });

  it('inicia partida de duplas fechando modal e navegando com prefixo da área', async () => {
    const state = buildState();
    const router = { push: jest.fn() } as any;
    const setup = { serveOrder: { player1: ['p1', 'p1b'], player2: ['p2', 'p2b'] }, receiveDeuce: { player1: 'p1', player2: 'p2' }, changes: [] };
    const { result } = renderHook(() => useNewMatchSelectionActions(state, router, jest.fn()));
    await act(async () => { await result.current.selectDoublesServingSetup('p1', setup); });
    expect(startMatch).toHaveBeenCalledWith('match-123', 'p1', setup);
    expect(state.setShowServerModal).toHaveBeenCalledWith(false);
    expect(router.push).toHaveBeenCalledWith('/clube/treinador/match/match-123/scoring');
  });
});
