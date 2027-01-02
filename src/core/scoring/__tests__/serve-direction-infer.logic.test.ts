import { COURT_GEOMETRY } from '../court-geometry';
import { deriveLegacyCourtSide, inferServeDirection } from '../serve-direction-infer.logic';

const { viewW, singlesL, singlesR, centerX } = COURT_GEOMETRY;
const xPct = (gx: number) => Math.round((gx / viewW) * 1000) / 10;

describe('serve-direction-infer.logic', () => {
  it('ACE deuce divide a caixa alvo (130..201) em fechado / centro / aberto', () => {
    const trigger = { kind: 'how-ended' as const, option: 'ACE' as const };
    expect(inferServeDirection({ trigger, xPct: xPct(centerX + 8), serveCourtSide: 'deuce' })).toBe('fechado');
    expect(inferServeDirection({ trigger, xPct: xPct(centerX + 35), serveCourtSide: 'deuce' })).toBe('centro');
    expect(inferServeDirection({ trigger, xPct: xPct(singlesR - 5), serveCourtSide: 'deuce' })).toBe('aberto');
  });

  it('ACE ad divide a caixa alvo (59..130) espelhando fechado / centro / aberto', () => {
    const trigger = { kind: 'how-ended' as const, option: 'ACE' as const };
    expect(inferServeDirection({ trigger, xPct: xPct(centerX - 8), serveCourtSide: 'ad' })).toBe('fechado');
    expect(inferServeDirection({ trigger, xPct: xPct(centerX - 35), serveCourtSide: 'ad' })).toBe('centro');
    expect(inferServeDirection({ trigger, xPct: xPct(singlesL + 5), serveCourtSide: 'ad' })).toBe('aberto');
  });

  it('Falta OUT classifica fora da lateral como aberto e caixa errada como fechado', () => {
    const trigger = { kind: 'fault' as const, faultType: 'out' as const };
    expect(inferServeDirection({ trigger, xPct: xPct(singlesR + 12), serveCourtSide: 'deuce' })).toBe('aberto');
    expect(inferServeDirection({ trigger, xPct: xPct(centerX - 15), serveCourtSide: 'deuce' })).toBe('fechado');
    expect(inferServeDirection({ trigger, xPct: xPct(singlesL - 12), serveCourtSide: 'ad' })).toBe('aberto');
    expect(inferServeDirection({ trigger, xPct: xPct(centerX + 15), serveCourtSide: 'ad' })).toBe('fechado');
  });

  it('Falta NET e gatilhos não-saque retornam undefined', () => {
    expect(inferServeDirection({ trigger: { kind: 'fault', faultType: 'net' }, xPct: 50, serveCourtSide: 'deuce' })).toBeUndefined();
    expect(inferServeDirection({ trigger: { kind: 'how-ended', option: 'WINNER' }, xPct: 50, serveCourtSide: 'deuce' })).toBeUndefined();
    expect(inferServeDirection({ trigger: null, xPct: 50, serveCourtSide: 'deuce' })).toBeUndefined();
  });

  it('deriveLegacyCourtSide usa courtSide salvo ou infere pelo placar/tiebreak/deuce', () => {
    expect(deriveLegacyCourtSide({ courtSide: 'ad', gameScore: { player1: 0, player2: 0 } })).toBe('ad');
    expect(deriveLegacyCourtSide({ courtSide: undefined, gameScore: { player1: 0, player2: 0 } })).toBe('deuce');
    expect(deriveLegacyCourtSide({ courtSide: undefined, gameScore: { player1: 1, player2: 0 } })).toBe('ad');
    expect(deriveLegacyCourtSide({ courtSide: undefined, gameScore: { player1: 3, player2: 3 }, gameIsDeuce: true, gameAdvantage: 'player1' })).toBe('ad');
    expect(deriveLegacyCourtSide({ courtSide: undefined, gameScore: { player1: 3, player2: 3 }, gameIsDeuce: true, gameAdvantage: null })).toBe('deuce');
    expect(deriveLegacyCourtSide({ courtSide: undefined, gameScore: { player1: 2, player2: 1 }, isTiebreak: true })).toBe('ad');
  });
});
