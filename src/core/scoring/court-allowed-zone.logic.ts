import { COURT_GEOMETRY } from './court-geometry';
import type {
  AllowedCourtArea,
  CourtClickValidationResult,
  CourtConstraintContext,
  ServeCourtSide,
} from './court-allowed-zone.types';

const { viewW, viewH, courtX, courtRight, netY, baselineY, singlesL, singlesR, serviceY, centerX } = COURT_GEOMETRY;

/** Limite inferior (espaço interno pré-rotação) da faixa próxima à rede para erros NET. */
export const NET_ZONE_MAX_Y = 107;
/** Tolerância de borda em unidades SVG (~2%) para bolas "na linha" em áreas fechadas. */
export const EDGE_SNAP_MARGIN = 6;

const roundPct = (v: number) => Math.min(100, Math.max(0, Math.round(v * 10) / 10));
const serviceBox = (s: ServeCourtSide) => ({
  x1: s === 'deuce' ? centerX : singlesL, y1: netY, x2: s === 'deuce' ? singlesR : centerX, y2: serviceY,
});
const courtBounds = (isDoubles: boolean) => ({
  x1: isDoubles ? courtX : singlesL, y1: netY, x2: isDoubles ? courtRight : singlesR, y2: baselineY,
});
const netZoneRect = () => ({
  kind: 'rect' as const, x1: courtX, y1: netY, x2: courtRight, y2: NET_ZONE_MAX_Y, snapMargin: EDGE_SNAP_MARGIN,
});
const ANY_AREA: AllowedCourtArea = { shape: { kind: 'any' }, tone: 'volt', hint: '', blockedMessage: '' };

function resolveFaultArea(faultType: 'out' | 'net', serveCourtSide: ServeCourtSide): AllowedCourtArea {
  if (faultType === 'net') {
    return {
      shape: netZoneRect(), tone: 'alert',
      hint: 'Falta na rede · marque na faixa junto à rede',
      blockedMessage: 'Falta NET deve ser marcada na faixa próxima à rede.',
    };
  }
  const sideLabel = serveCourtSide === 'deuce' ? 'Iguais' : 'Vantagem';
  return {
    shape: { kind: 'outside-rect', ...serviceBox(serveCourtSide) }, tone: 'alert',
    hint: `Saque ${sideLabel} · marque fora da caixa de saque`,
    blockedMessage: 'Falta OUT deve ser marcada fora da caixa de saque.',
  };
}

export function resolveAllowedCourtArea(ctx: CourtConstraintContext): AllowedCourtArea {
  const { trigger, serveCourtSide, isDoubles, errorOutcome = 'out' } = ctx;
  if (!trigger) return ANY_AREA;
  if (trigger.kind === 'fault') return resolveFaultArea(trigger.faultType, serveCourtSide);
  const sideLabel = serveCourtSide === 'deuce' ? 'Iguais' : 'Vantagem';

  if (trigger.option === 'ACE') {
    return {
      shape: { kind: 'rect', ...serviceBox(serveCourtSide), snapMargin: EDGE_SNAP_MARGIN },
      tone: 'volt',
      hint: `Saque ${sideLabel} · marque na caixa destacada`,
      blockedMessage: 'ACE deve ser marcado dentro da caixa de saque destacada.',
    };
  }
  if (trigger.option === 'WINNER') {
    return {
      shape: { kind: 'rect', ...courtBounds(isDoubles), snapMargin: EDGE_SNAP_MARGIN }, tone: 'volt',
      hint: isDoubles ? 'Winner · marque dentro da quadra de duplas' : 'Winner · marque dentro da quadra de simples',
      blockedMessage: 'Winner deve ser marcado dentro dos limites da quadra.',
    };
  }
  if (trigger.option === 'ERRO_FORCADO' || trigger.option === 'ERRO_NAO_FORCADO') {
    if (errorOutcome === 'net') {
      return {
        shape: netZoneRect(), tone: 'alert',
        hint: 'Erro na rede · marque na faixa junto à rede',
        blockedMessage: 'Erro na rede deve ser marcado na faixa próxima à rede.',
      };
    }
    return {
      shape: { kind: 'outside-rect', ...courtBounds(isDoubles) }, tone: 'alert',
      hint: 'Erro fora · marque fora dos limites da quadra',
      blockedMessage: 'Erro fora deve ser marcado fora dos limites da quadra.',
    };
  }
  return ANY_AREA;
}

export function validateCourtClick(
  xPct: number, yPct: number, area?: AllowedCourtArea | null,
): CourtClickValidationResult {
  if (!area || area.shape.kind === 'any') return { valid: true, x: xPct, y: yPct };
  const gx = (xPct / 100) * viewW;
  const gy = (yPct / 100) * viewH;
  const { shape } = area;

  if (shape.kind === 'rect') {
    const snap = shape.snapMargin ?? 0;
    const inside = gx >= shape.x1 - snap && gx <= shape.x2 + snap && gy >= shape.y1 - snap && gy <= shape.y2 + snap;
    if (!inside) return { valid: false, reason: area.blockedMessage };
    const cx = Math.min(shape.x2, Math.max(shape.x1, gx));
    const cy = Math.min(shape.y2, Math.max(shape.y1, gy));
    return { valid: true, x: roundPct((cx / viewW) * 100), y: roundPct((cy / viewH) * 100) };
  }
  const strictlyInside = gx > shape.x1 && gx < shape.x2 && gy > shape.y1 && gy < shape.y2;
  return strictlyInside ? { valid: false, reason: area.blockedMessage } : { valid: true, x: xPct, y: yPct };
}
