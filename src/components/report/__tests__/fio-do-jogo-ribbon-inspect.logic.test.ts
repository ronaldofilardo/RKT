import type { ReportData } from '@/app/match/[id]/report/report.types';
import type { TimelinePoint } from '@/core/scoring/types';
import { buildPlayerNameMap, buildRibbonInspectModel, resolveMomentumLabel } from '../fio-do-jogo-ribbon-inspect.logic';

function makePoint(overrides: Partial<TimelinePoint> = {}): TimelinePoint {
  return {
    pointNumber: 1,
    winner: 'PLAYER_1',
    type: 'WINNER',
    server: 'player1',
    isFirstServe: true,
    isSecondServe: false,
    gameScore: { player1: 0, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    setNumber: 1,
    isBreakPoint: false,
    isGameBall: false,
    isSetBall: false,
    rallyLength: 1,
    rallyDetails: null,
    isTiebreak: false,
    pointDetails: {} as TimelinePoint['pointDetails'],
    ...overrides,
  };
}

describe('fio-do-jogo-ribbon-inspect.logic', () => {
  it.each([
    { gameScore: { player1: 1, player2: 2 }, gameIsDeuce: false, gameAdvantage: null, isTiebreak: false, expected: '15x30' },
    { gameScore: { player1: 3, player2: 3 }, gameIsDeuce: true, gameAdvantage: null, isTiebreak: false, expected: '40x40' },
    { gameScore: { player1: 3, player2: 3 }, gameIsDeuce: true, gameAdvantage: 'player1' as const, isTiebreak: false, expected: 'ADx40' },
    { gameScore: { player1: 5, player2: 3 }, gameIsDeuce: false, gameAdvantage: null, isTiebreak: true, expected: '5x3' },
  ])('formata gameScore como $expected', ({ gameScore, gameIsDeuce, gameAdvantage, isTiebreak, expected }) => {
    const pt = makePoint({ gameScore, gameIsDeuce, gameAdvantage, isTiebreak });
    const vm = buildRibbonInspectModel({ point: pt, ribbonPoints: [pt], selectedIndex: 0, player1Name: 'A', player2Name: 'B' });
    expect(vm.gameScoreText).toBe(expected);
  });

  it('resolve sacador e definidor individuais em duplas com 2º saque', () => {
    const report = {
      player1: { id: 'p1', name: 'Adam' },
      player1Partner: { id: 'p1b', name: 'Daniel' },
      player2: { id: 'p2', name: 'João' },
      player2Partner: { id: 'p2b', name: 'John' },
    } as ReportData;
    const pt = makePoint({ server: 'player1', serverId: 'p1b', hitterId: 'p1', isSecondServe: true, gamesScore: { player1: 3, player2: 2 } });
    const vm = buildRibbonInspectModel({ point: pt, ribbonPoints: [pt], selectedIndex: 0, player1Name: 'Adam / Daniel', player2Name: 'João / John', playerNameById: buildPlayerNameMap(report) });
    expect(vm.serverName).toBe('Daniel');
    expect(vm.hitterName).toBe('Adam');
    expect(vm.serveOrderLabel).toBe('2º saque');
    expect(vm.gamesScoreText).toBe('Games 3–2');
  });

  it.each([
    { overrides: { isBreakPoint: true, server: 'player1' as const, winner: 'PLAYER_2' as const }, expected: 'Break convertido' },
    { overrides: { isBreakPoint: true, server: 'player1' as const, winner: 'PLAYER_1' as const }, expected: 'Break salvo' },
    { overrides: { isSetBall: true }, expected: 'Set point' },
    { overrides: { isGameBall: true }, expected: 'Game point' },
    { overrides: { isTiebreak: true }, expected: 'Tiebreak' },
  ])('emite badge de pressão $expected', ({ overrides, expected }) => {
    const pt = makePoint(overrides);
    const vm = buildRibbonInspectModel({ point: pt, ribbonPoints: [pt], selectedIndex: 0, player1Name: 'A', player2Name: 'B' });
    expect(vm.pressureBadges.map((badge) => badge.label)).toContain(expected);
  });

  it('identifica sequência seguida e interrupção de sequência', () => {
    const points = [
      makePoint({ pointNumber: 1, winner: 'PLAYER_1' }),
      makePoint({ pointNumber: 2, winner: 'PLAYER_1' }),
      makePoint({ pointNumber: 3, winner: 'PLAYER_1' }),
      makePoint({ pointNumber: 4, winner: 'PLAYER_2' }),
    ];
    expect(resolveMomentumLabel(points, 0)).toBeNull();
    expect(resolveMomentumLabel(points, 2)).toBe('3º seguido');
    expect(resolveMomentumLabel(points, 3)).toBe('Quebrou seq. de 3');
  });

  it('extrai chips de ACE, rally, trocas, áudio e nota quando presentes', () => {
    const ace = makePoint({ type: 'ACE', rallyDetails: { efeito: 'slice', direcao: 'aberto' }, hasAudioNote: true, audioNoteDuration: 12, note: 'Saque aberto' });
    const rally = makePoint({ type: 'WINNER', rallyLength: 6, courtSide: 'ad', rallyDetails: { situacao: 'rede', golpe: 'vfh', direcao: 'cruzada' } });
    const aceVm = buildRibbonInspectModel({ point: ace, ribbonPoints: [ace], selectedIndex: 0, player1Name: 'A', player2Name: 'B' });
    const rallyVm = buildRibbonInspectModel({ point: rally, ribbonPoints: [rally], selectedIndex: 0, player1Name: 'A', player2Name: 'B' });

    expect(aceVm.detailChips).toEqual(['1º ACE-SLI-AB']);
    expect(aceVm.audioBadge).toBe('Áudio 0:12');
    expect(aceVm.notePreview).toBe('Saque aberto');
    expect(rallyVm.detailChips).toEqual(['Rede', 'VFH', 'X', '5-8 trocas', 'Lado Ad']);
  });

  it('exibe chip de quique desambiguado de Lado Ig/Ad quando courtZone está presente', () => {
    const withPique = makePoint({
      type: 'WINNER', server: 'player1', winner: 'PLAYER_1', courtSide: 'deuce',
      rallyDetails: { situacao: 'fundo', golpe: 'fh', courtZone: { x: 40, y: 70, side: 'receiver' } },
    });
    const vm = buildRibbonInspectModel({ point: withPique, ribbonPoints: [withPique], selectedIndex: 0, player1Name: 'A', player2Name: 'B' });
    expect(vm.detailChips).toContain('Lado Ig');
    expect(vm.detailChips).toContain('Quique: alvo');
  });
});
