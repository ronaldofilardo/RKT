import { ScoringEngine } from '../engine';
import { getFormatLabel } from '../format-labels';
import { isNoAdFormat, setsToWinForFormat, totalSetsForFormat } from '../format-rules';
import { isDecisivePoint, isTimelineBreakPoint } from '@/core/report/pressure-point-eval.logic';
import { getMatchFormatShortLabel } from '@/app/gestor/club-matches.logic';
import { poolFormatLabel } from '@/app/partidas-publicas/public-match-pool.logic';
import type { TimelinePoint } from '../types';

function scoreGame(engine: ScoringEngine, winnerId: string) {
  for (let i = 0; i < 4; i++) engine.applyPoint({ winnerId });
}

describe('SINGLE_SET e SINGLE_SET_NO_AD', () => {
  it('configura setsToWin=1, totalSets=1 e isNoAd corretamente', () => {
    expect(setsToWinForFormat('SINGLE_SET')).toBe(1);
    expect(totalSetsForFormat('SINGLE_SET')).toBe(1);
    expect(isNoAdFormat('SINGLE_SET')).toBe(false);
    expect(setsToWinForFormat('SINGLE_SET_NO_AD')).toBe(1);
    expect(totalSetsForFormat('SINGLE_SET_NO_AD')).toBe(1);
    expect(isNoAdFormat('SINGLE_SET_NO_AD')).toBe(true);
  });

  it('encerra SINGLE_SET em 6-0 após um único set', () => {
    const engine = new ScoringEngine({ format: 'SINGLE_SET', player1Id: 'p1', player2Id: 'p2', initialServerId: 'p1' });
    for (let g = 0; g < 6; g++) scoreGame(engine, 'p1');
    const state = engine.getState();
    expect(state.isFinished).toBe(true);
    expect(state.winner).toBe('player1');
    expect(state.setsWon.player1).toBe(1);
  });

  it('mantém vantagem em 40-40 no SINGLE_SET e fecha no ponto decisivo no SINGLE_SET_NO_AD', () => {
    const adv = new ScoringEngine({ format: 'SINGLE_SET', player1Id: 'p1', player2Id: 'p2', initialServerId: 'p1' });
    const noAd = new ScoringEngine({ format: 'SINGLE_SET_NO_AD', player1Id: 'p1', player2Id: 'p2', initialServerId: 'p1' });
    for (let i = 0; i < 3; i++) {
      adv.applyPoint({ winnerId: 'p1' }); adv.applyPoint({ winnerId: 'p2' });
      noAd.applyPoint({ winnerId: 'p1' }); noAd.applyPoint({ winnerId: 'p2' });
    }
    adv.applyPoint({ winnerId: 'p1' });
    expect(adv.getState().sets.length).toBe(0);
    expect(adv.getState().currentGame.advantage).toBe('player1');

    noAd.applyPoint({ winnerId: 'p1' });
    expect(noAd.getState().sets[0].player1).toBe(1);
  });

  it('inicia tiebreak regular de 7 pontos em 6-6 e encerra partida em 7-6', () => {
    const engine = new ScoringEngine({ format: 'SINGLE_SET', player1Id: 'p1', player2Id: 'p2', initialServerId: 'p1' });
    for (let g = 0; g < 6; g++) {
      scoreGame(engine, 'p1');
      scoreGame(engine, 'p2');
    }
    expect(engine.getState().sets[0].isTiebreak).toBe(true);
    for (let i = 0; i < 7; i++) engine.applyPoint({ winnerId: 'p1' });
    expect(engine.getState().isFinished).toBe(true);
    expect(engine.getState().winner).toBe('player1');
  });

  it('detecta ponto decisivo como break point no relatório para SINGLE_SET_NO_AD', () => {
    const pt = {
      isTiebreak: false, server: 'player1',
      gameScore: { player1: 3, player2: 3 }, gameIsDeuce: true, gameAdvantage: null,
    } as unknown as TimelinePoint;
    expect(isDecisivePoint(pt, 'SINGLE_SET_NO_AD')).toBe(true);
    expect(isTimelineBreakPoint(pt, 2, 'SINGLE_SET_NO_AD')).toBe(true);
    expect(isDecisivePoint(pt, 'SINGLE_SET')).toBe(false);
    expect(isTimelineBreakPoint(pt, 2, 'SINGLE_SET')).toBe(false);
  });

  it('exibe labels amigáveis em format-labels, gestor e pool público', () => {
    expect(getFormatLabel('SINGLE_SET')).toBe('Set único com vantagem');
    expect(getFormatLabel('SINGLE_SET_NO_AD')).toBe('Set único "no ad"');
    expect(getMatchFormatShortLabel('SINGLE_SET')).toBe('1 Set');
    expect(getMatchFormatShortLabel('SINGLE_SET_NO_AD')).toBe('1 Set No-Ad');
    expect(poolFormatLabel('SINGLE_SET')).toBe('Set único');
    expect(poolFormatLabel('SINGLE_SET_NO_AD')).toBe('Set único No-Ad');
  });
});
