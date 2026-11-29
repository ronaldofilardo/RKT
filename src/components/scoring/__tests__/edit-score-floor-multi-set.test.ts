import { getFreshFloorError } from '../edit-score-confirm-floor.logic';
import { deriveEditScoreCurrentSets } from '@/app/match/[id]/scoring/scoring-page-derived-edit-score.logic';
import type { ScoringState } from '@/core/scoring/types';

describe('Correção de regressão do piso de edição entre sets (Cenário do usuário: Set 1 = 6x1, Set 2 = 3x5)', () => {
  it('deriveEditScoreCurrentSets deve retornar 0x0 para o novo set quando o set 1 está concluído em 6x1', () => {
    const state: ScoringState = {
      sets: [{ player1: 6, player2: 1 }],
      setsWon: { player1: 1, player2: 0 },
      currentGame: { player1: 0, player2: 0, secondServe: false },
      server: 'player1',
      winner: null,
      isFinished: false,
    };

    const currentSets = deriveEditScoreCurrentSets(state, 'BEST_OF_3');
    expect(currentSets).toEqual({ player1: 0, player2: 0 });
  });

  it('getFreshFloorError não deve bloquear 3x5 no Set 2 quando Set 1 terminou em 6x1', async () => {
    // onRefreshFloor retorna o resultado de deriveEditScoreCurrentSets para o set 2
    const onRefreshFloor = jest.fn().mockResolvedValue({ player1: 0, player2: 0 });
    const floorCurrentSets = { player1: 0, player2: 0 };
    const isSetTrulyCompleted = false; // 3x5 está em andamento

    const error = await getFreshFloorError(
      onRefreshFloor,
      floorCurrentSets,
      isSetTrulyCompleted,
      3, // p1Val
      5, // p2Val
    );

    expect(error).toBeNull();
  });

  it('getFreshFloorError deve continuar bloqueando regressão real dentro do próprio set em andamento', async () => {
    // Set 2 já avançou para 4x2 e o usuário tenta regredir para 3x2
    const onRefreshFloor = jest.fn().mockResolvedValue({ player1: 4, player2: 2 });
    const floorCurrentSets = { player1: 4, player2: 2 };
    const isSetTrulyCompleted = false;

    const error = await getFreshFloorError(
      onRefreshFloor,
      floorCurrentSets,
      isSetTrulyCompleted,
      3, // p1Val
      2, // p2Val
    );

    expect(error).toContain('inferior');
    expect(error).toContain('4x2');
  });
});
