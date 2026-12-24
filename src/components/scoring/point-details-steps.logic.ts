import type { PointDetailsForm, Vencedor } from './point-details-logic';
import { getGolpeEspOptions, shouldShowDuracao, shouldShowEfeito, shouldShowSubtipo1 } from './point-details-logic';

export type StepKey = 'situacao' | 'tipo' | 'golpe' | 'subtipo1' | 'efeito' | 'direcao' | 'golpeEsp' | 'duracao';

export const STEP_ORDER: readonly StepKey[] = [
  'situacao', 'tipo', 'golpe', 'subtipo1', 'efeito', 'direcao', 'golpeEsp', 'duracao',
];

const STEP_VISIBILITY: Record<StepKey, (form: PointDetailsForm, vencedor: Vencedor) => boolean> = {
  situacao: () => true,
  tipo: (f) => f.situacao != null,
  golpe: (f) => f.situacao != null && f.tipo != null,
  subtipo1: (f, v) => f.situacao != null && f.tipo != null && f.golpe != null && shouldShowSubtipo1(v, f.situacao, f.tipo),
  efeito: (f, v) => f.situacao != null && f.tipo != null && f.golpe != null && shouldShowEfeito(v, f.situacao, f.tipo, Boolean(f.subtipo1), Boolean(f.subtipo2), f.golpe),
  direcao: (f) => f.golpe != null,
  golpeEsp: (f, v) => f.golpe != null && getGolpeEspOptions(f.golpe, f.efeito, v, f.situacao ?? 'fundo', f.tipo ?? 'winner', f.subtipo2, f.direcao).length > 0,
  duracao: (f) => shouldShowDuracao(f.situacao, f.golpe, f.subtipo1),
};

/** Espelha as condições de renderização do SectionRenderer. */
export function isStepVisible(step: StepKey, form: PointDetailsForm, vencedor: Vencedor): boolean {
  return STEP_VISIBILITY[step]?.(form, vencedor) ?? false;
}
