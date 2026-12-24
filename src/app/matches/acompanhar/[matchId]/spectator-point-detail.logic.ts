import type { TimelinePoint } from '@/core/scoring/types';
import type { SpectatorPoint } from '@/core/spectate';
import { formatAceOrDf } from '@/components/scoring/timeline-format-ace-df';
import {
  situacaoLabel, tipoLabel, golpeLabel, efeitoLabel, direcaoLabel,
  golpeEspLabel, subtipo1Label, subtipo2Label, duracaoLabel,
} from '@/components/scoring/timeline-format-labels';

export type DetailTone = 'green' | 'red' | 'amber' | 'gray';
export interface DetailChip { text: string; tone: DetailTone }

const TIPO_TONE: Record<string, DetailTone> = {
  winner: 'green', erro_nao_forcado: 'red', erro_forcado: 'amber', dupla_falta: 'red',
};

type SpectatorDetails = NonNullable<SpectatorPoint['details']>;

const DETAIL_CHIP_SPECS: Array<{ key: keyof SpectatorDetails; format: (v: string) => string | undefined; tone?: (v: string) => DetailTone }> = [
  { key: 'situacao', format: situacaoLabel },
  { key: 'tipo', format: tipoLabel, tone: (v) => TIPO_TONE[v] ?? 'gray' },
  { key: 'golpe', format: golpeLabel },
  { key: 'subtipo1', format: subtipo1Label },
  { key: 'subtipo2', format: subtipo2Label },
  { key: 'efeito', format: efeitoLabel },
  { key: 'direcao', format: direcaoLabel },
  { key: 'golpeEsp', format: golpeEspLabel },
  { key: 'duracao', format: duracaoLabel },
];

/**
 * Chips da cascata do ponto com as mesmas abreviações da timeline do anotador.
 */
export function buildSpectatorDetailChips(point: SpectatorPoint): DetailChip[] {
  const d = point.details;
  if (point.type === 'ACE' || point.type === 'DOUBLE_FAULT' || point.type === 'FAULT_SECOND') {
    const text = formatAceOrDf({
      type: point.type,
      isSecondServe: Boolean(d?.isSecondServe),
      rallyDetails: d ? { efeito: d.efeito, direcao: d.direcao } : undefined,
      firstFault: d?.firstFault ?? null,
    } as unknown as TimelinePoint);
    return text === '–' ? [] : [{ text, tone: point.type === 'ACE' ? 'green' : 'red' }];
  }
  if (!d) return [];

  const chips: DetailChip[] = [];
  for (const spec of DETAIL_CHIP_SPECS) {
    const raw = d[spec.key];
    if (typeof raw !== 'string' || !raw) continue;
    const text = spec.format(raw);
    if (text && text !== '–') chips.push({ text, tone: spec.tone ? spec.tone(raw) : 'gray' });
  }
  return chips;
}
