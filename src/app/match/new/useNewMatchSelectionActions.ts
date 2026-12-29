import { useRouter } from 'next/navigation';
import { useToast } from '@/components/Toast';
import { useAreaPath } from '@/hooks/use-area-path';
import { logger } from '@/lib/logger';
import type { Athlete } from './types';
import type { NewMatchState } from './useNewMatchState';
import { startMatch } from './start-match.logic';

type SelectionDependencies = Pick<NewMatchState,
  'setTournamentName' | 'setShowTournamentDropdown' | 'setNewAthleteFor' |
  'setShowNewAthleteModal' | 'setSelectedP1' | 'setPlayer1DropdownOpen' |
  'setSelectedP2' | 'setPlayer2DropdownOpen' |
  'setSelectedP1Partner' | 'setPlayer1PartnerDropdownOpen' |
  'setSelectedP2Partner' | 'setPlayer2PartnerDropdownOpen' |
  'newAthleteFor' |
  'setShowServerModal' | 'createdMatchId' | 'setStartingMatch' | 'setCreatedMatchId' |
  'setAthletes' | 'setFollowedPlayerIds' | 'addCreatorAvulso'
>;

export function useNewMatchSelectionActions(
  state: SelectionDependencies,
  router: ReturnType<typeof useRouter>,
  toast: ReturnType<typeof useToast>['toast'],
) {
  const toAreaPath = useAreaPath();
  const selectTournamentFromSuggestions = (name: string) => {
    state.setTournamentName(name);
    state.setShowTournamentDropdown(false);
  };

  const openNewAthleteModal = (player: 'p1' | 'p2' | 'p1Partner' | 'p2Partner') => {
    state.setNewAthleteFor(player);
    state.setShowNewAthleteModal(true);
  };

  const selectAthleteFromList = (player: 'p1' | 'p2' | 'p1Partner' | 'p2Partner', athlete: Athlete | null) => {
    if (player === 'p1') { state.setSelectedP1(athlete); state.setPlayer1DropdownOpen(false); }
    else if (player === 'p2') { state.setSelectedP2(athlete); state.setPlayer2DropdownOpen(false); }
    else if (player === 'p1Partner') { state.setSelectedP1Partner(athlete); state.setPlayer1PartnerDropdownOpen(false); }
    else if (player === 'p2Partner') { state.setSelectedP2Partner(athlete); state.setPlayer2PartnerDropdownOpen(false); }
  };

  const onAthleteCreationComplete = (athlete: Athlete) => {
    state.setAthletes((prev) => {
      if (prev.some((a) => a.id === athlete.id)) return prev;
      return [...prev, athlete];
    });
    if (athlete.isAvulso) {
      state.addCreatorAvulso?.({ ...athlete, identityStatus: 'PROVISIONAL', userId: null });
    } else {
      state.setFollowedPlayerIds?.((prev) => (prev.includes(athlete.id) ? prev : [...prev, athlete.id]));
    }
    if (state.newAthleteFor) {
      selectAthleteFromList(state.newAthleteFor, athlete);
    }
    state.setShowNewAthleteModal(false);
    state.setNewAthleteFor(null);
  };

  const startAndNavigateToScoring = async (
    serverId: string,
    errorLabel: string,
    errorMessage: string,
    doublesSetup?: unknown,
  ) => {
    if (!state.createdMatchId) return;
    state.setStartingMatch(true);
    try {
      await startMatch(state.createdMatchId, serverId, doublesSetup);
      state.setShowServerModal(false);
      router.push(toAreaPath(`/match/${state.createdMatchId}/scoring`) as any);
    } catch (err) {
      logger.error(`[${errorLabel}] Exception:`, err);
      toast({ type: 'error', message: errorMessage });
      state.setStartingMatch(false);
    }
  };

  const selectServingPlayer = (serverId: string) =>
    startAndNavigateToScoring(serverId, 'selectServingPlayer', 'Erro ao iniciar partida');

  const selectDoublesServingSetup = (initialServerId: string, doublesSetup: unknown) =>
    startAndNavigateToScoring(initialServerId, 'selectDoublesServingSetup', 'Erro ao iniciar partida de duplas', doublesSetup);

  return {
    selectTournamentFromSuggestions,
    openNewAthleteModal,
    selectAthleteFromList,
    onAthleteCreationComplete,
    selectServingPlayer,
    selectDoublesServingSetup,
  };
}
