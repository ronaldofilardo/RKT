import { COURT_GEOMETRY } from '../court-geometry';
import {
  EDGE_SNAP_MARGIN,
  NET_ZONE_MAX_Y,
  resolveAllowedCourtArea,
  validateCourtClick,
} from '../court-allowed-zone.logic';

const { viewW, viewH, courtX, courtRight, netY, baselineY, singlesL, singlesR, serviceY, centerX } = COURT_GEOMETRY;

const toPct = (gx: number, gy: number) => ({
  x: Math.round((gx / viewW) * 1000) / 10,
  y: Math.round((gy / viewH) * 1000) / 10,
});

describe('court-allowed-zone.logic', () => {
  describe('ACE', () => {
    it('deuce: aceita dentro da caixa diagonal (centerX..singlesR, netY..serviceY) e bloqueia caixa ad', () => {
      const area = resolveAllowedCourtArea({
        trigger: { kind: 'how-ended', option: 'ACE' },
        side: 'receiver',
        serveCourtSide: 'deuce',
        isDoubles: false,
      });
      expect(area.tone).toBe('volt');

      const inside = toPct((centerX + singlesR) / 2, (netY + serviceY) / 2);
      expect(validateCourtClick(inside.x, inside.y, area).valid).toBe(true);

      const wrongBox = toPct((singlesL + centerX) / 2, (netY + serviceY) / 2);
      expect(validateCourtClick(wrongBox.x, wrongBox.y, area).valid).toBe(false);

      const pastServiceLine = toPct((centerX + singlesR) / 2, serviceY + EDGE_SNAP_MARGIN + 20);
      expect(validateCourtClick(pastServiceLine.x, pastServiceLine.y, area).valid).toBe(false);
    });

    it('ad: aceita dentro da caixa ad (singlesL..centerX) e faz snap na borda dentro da margem', () => {
      const area = resolveAllowedCourtArea({
        trigger: { kind: 'how-ended', option: 'ACE' },
        side: 'receiver',
        serveCourtSide: 'ad',
        isDoubles: false,
      });
      const inside = toPct((singlesL + centerX) / 2, 100);
      expect(validateCourtClick(inside.x, inside.y, area).valid).toBe(true);

      const nearLine = toPct(singlesL - 3, 100);
      const snapped = validateCourtClick(nearLine.x, nearLine.y, area);
      expect(snapped.valid).toBe(true);
      if (snapped.valid) {
        expect(snapped.x).toBeCloseTo(Math.round((singlesL / viewW) * 1000) / 10, 1);
      }

      const deuceBox = toPct((centerX + singlesR) / 2, 100);
      expect(validateCourtClick(deuceBox.x, deuceBox.y, area).valid).toBe(false);
    });
  });

  describe('SERVE_FAULT', () => {
    it('OUT: bloqueia interior da caixa alvo e aceita longa, corredor e caixa errada', () => {
      const area = resolveAllowedCourtArea({
        trigger: { kind: 'fault', faultType: 'out' },
        side: 'receiver',
        serveCourtSide: 'deuce',
        isDoubles: false,
      });
      expect(area.tone).toBe('alert');

      const insideTarget = toPct((centerX + singlesR) / 2, 100);
      expect(validateCourtClick(insideTarget.x, insideTarget.y, area).valid).toBe(false);

      const long = toPct((centerX + singlesR) / 2, serviceY + 40);
      expect(validateCourtClick(long.x, long.y, area).valid).toBe(true);

      const wide = toPct(singlesR + 15, 100);
      expect(validateCourtClick(wide.x, wide.y, area).valid).toBe(true);

      const wrongBox = toPct((singlesL + centerX) / 2, 100);
      expect(validateCourtClick(wrongBox.x, wrongBox.y, area).valid).toBe(true);
    });

    it('NET: aceita faixa junto à rede e bloqueia fundo da quadra', () => {
      const area = resolveAllowedCourtArea({
        trigger: { kind: 'fault', faultType: 'net' },
        side: 'server',
        serveCourtSide: 'ad',
        isDoubles: false,
      });
      expect(area.tone).toBe('alert');

      const nearNet = toPct(centerX, (netY + NET_ZONE_MAX_Y) / 2);
      expect(validateCourtClick(nearNet.x, nearNet.y, area).valid).toBe(true);

      const deep = toPct(centerX, baselineY - 20);
      expect(validateCourtClick(deep.x, deep.y, area).valid).toBe(false);
    });
  });

  describe('WINNER', () => {
    it('simples bloqueia corredor de duplas; duplas aceita corredor e ambos bloqueiam fora', () => {
      const singlesArea = resolveAllowedCourtArea({
        trigger: { kind: 'how-ended', option: 'WINNER' },
        side: 'receiver',
        serveCourtSide: 'deuce',
        isDoubles: false,
      });
      const doublesArea = resolveAllowedCourtArea({
        trigger: { kind: 'how-ended', option: 'WINNER' },
        side: 'receiver',
        serveCourtSide: 'deuce',
        isDoubles: true,
      });

      const alley = toPct(courtX + 8, 250);
      expect(validateCourtClick(alley.x, alley.y, singlesArea).valid).toBe(false);
      expect(validateCourtClick(alley.x, alley.y, doublesArea).valid).toBe(true);

      const outside = toPct(10, 250);
      expect(validateCourtClick(outside.x, outside.y, singlesArea).valid).toBe(false);
      expect(validateCourtClick(outside.x, outside.y, doublesArea).valid).toBe(false);

      const inside = toPct(centerX, 250);
      expect(validateCourtClick(inside.x, inside.y, singlesArea).valid).toBe(true);
    });
  });

  describe('ERRO_FORCADO / ERRO_NAO_FORCADO', () => {
    it('modo out aceita externo e bloqueia quadra válida; modo net aceita faixa da rede', () => {
      const outArea = resolveAllowedCourtArea({
        trigger: { kind: 'how-ended', option: 'ERRO_NAO_FORCADO' },
        side: 'server',
        serveCourtSide: 'deuce',
        isDoubles: false,
        errorOutcome: 'out',
      });
      const netArea = resolveAllowedCourtArea({
        trigger: { kind: 'how-ended', option: 'ERRO_FORCADO' },
        side: 'server',
        serveCourtSide: 'deuce',
        isDoubles: false,
        errorOutcome: 'net',
      });

      const insideCourt = toPct(centerX, 250);
      const outsideCourt = toPct(10, 250);
      expect(validateCourtClick(insideCourt.x, insideCourt.y, outArea).valid).toBe(false);
      expect(validateCourtClick(outsideCourt.x, outsideCourt.y, outArea).valid).toBe(true);

      const nearNet = toPct(centerX, 60);
      const deep = toPct(centerX, 250);
      expect(validateCourtClick(nearNet.x, nearNet.y, netArea).valid).toBe(true);
      expect(validateCourtClick(deep.x, deep.y, netArea).valid).toBe(false);
    });
  });

  it('sem trigger mantém clique livre (retrocompatível)', () => {
    const area = resolveAllowedCourtArea({
      trigger: null,
      side: 'receiver',
      serveCourtSide: 'deuce',
      isDoubles: false,
    });
    expect(area.shape.kind).toBe('any');
    expect(validateCourtClick(12.3, 88.7, area)).toEqual({ valid: true, x: 12.3, y: 88.7 });
  });
});
