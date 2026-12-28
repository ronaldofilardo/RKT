import type { TimelinePoint } from '@/core/scoring/types';
import { formatAceOrDf } from '@/components/scoring/timeline-format-ace-df';
import { resolvePointCourtZone } from '@/core/report/court-zone-scope.logic';
import {
  direcaoLabel,
  doublesFormationLabel,
  efeitoLabel,
  golpeEspLabel,
  golpeLabel,
  situacaoLabel,
  trocasFaixaLabel,
} from '@/components/scoring/timeline-format-labels';

export interface PressureBadge {
  label: string;
  tone: 'volt' | 'alert' | 'neutral';
}

/** Resolve contextual pressure badges (break point, set/game point, tiebreak). */
export function resolvePressureBadges(point: TimelinePoint): PressureBadge[] {
  const badges: PressureBadge[] = [];
  const isServerWinner =
    (point.server === 'player1' && point.winner === 'PLAYER_1') ||
    (point.server === 'player2' && point.winner === 'PLAYER_2');

  if (point.isBreakPoint) {
    badges.push({
      label: isServerWinner ? 'Break salvo' : 'Break convertido',
      tone: isServerWinner ? 'neutral' : 'volt',
    });
  }
  if (point.isSetBall) badges.push({ label: 'Set point', tone: 'alert' });
  else if (point.isGameBall) badges.push({ label: 'Game point', tone: 'neutral' });
  if (point.isTiebreak) badges.push({ label: 'Tiebreak', tone: 'neutral' });

  return badges;
}

/** Extract concise shot, serve, rally length and court-side chips when annotated. */
export function resolveDetailChips(point: TimelinePoint): string[] {
  const chips: string[] = [];
  const isServeEnding =
    point.type === 'ACE' || point.type === 'DOUBLE_FAULT' || point.type === 'FAULT_SECOND';

  if (isServeEnding) {
    const serveSummary = formatAceOrDf(point);
    if (serveSummary !== '–') chips.push(serveSummary);
  } else {
    const rd = point.rallyDetails;
    if (rd) {
      const labels = [
        situacaoLabel(rd.situacao),
        golpeLabel(rd.golpe),
        efeitoLabel(rd.efeito),
        direcaoLabel(rd.direcao),
        golpeEspLabel(rd.golpe_esp),
        doublesFormationLabel(rd.doublesFormation),
      ].filter((lbl) => lbl !== '–');
      chips.push(...labels);
    }
    if (point.rallyLength > 1) chips.push(`${trocasFaixaLabel(point.rallyLength)} trocas`);
  }

  if (point.courtSide) chips.push(point.courtSide === 'deuce' ? 'Lado Ig' : 'Lado Ad');
  const pique = resolvePointCourtZone(point);
  if (pique) chips.push(pique.courtScope === 'target' ? 'Quique: alvo' : 'Quique: própria');
  return chips;
}

/** Format coach audio note indicator with optional m:ss duration. */
export function formatAudioBadge(point: TimelinePoint): string | null {
  if (!point.hasAudioNote) return null;
  if (typeof point.audioNoteDuration === 'number' && point.audioNoteDuration > 0) {
    const totalSeconds = Math.round(point.audioNoteDuration);
    const mins = Math.floor(totalSeconds / 60);
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `Áudio ${mins}:${secs}`;
  }
  return 'Áudio';
}

/** Semantic chip tone matching Timeline badges for quique scope chips. */
export function resolveDetailChipClass(chip: string): string {
  if (chip === 'Quique: própria') {
    return 'border border-telemetry-alert/40 bg-telemetry-alert/15 text-telemetry-alert font-medium';
  }
  if (chip === 'Quique: alvo') {
    return 'border border-telemetry-volt/35 bg-telemetry-volt/10 text-telemetry-volt font-medium';
  }
  return 'border border-transparent bg-telemetry-card/80 dark:bg-white/5 text-telemetry-text-primary';
}
