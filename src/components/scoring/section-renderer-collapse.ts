import type { RallyTipo } from '@/core/scoring/types';
import { getTipoOptions, TIPO_LABELS, TIPO_DESCRIPTIONS } from './point-details-logic';

/**
 * S3 fix: quando true (duplas), colapsa erro_forcado e erro_nao_forcado em um
 * único botão "Erro" na seção 2. O testador pediu para remover a distinção
 * EF/ENF em duplas, pois ela não é relevante para o fluxo de anotação.
 * O valor salvo é sempre 'erro_nao_forcado' (default menos específico),
 * preservando compatibilidade com o payload existente.
 */
export const TIPO_LABELS_COLLAPSED = {
  ...TIPO_LABELS,
  erro_nao_forcado: 'Erro',
  erro_forcado: 'Erro',
};

export const TIPO_DESCRIPTIONS_COLLAPSED = {
  ...TIPO_DESCRIPTIONS,
  erro_nao_forcado: 'A dupla adversária errou a bola',
  erro_forcado: 'A dupla adversária errou a bola',
};

/**
 * Em duplas, deduplica as opções de tipo colapsando erro_forcado em
 * erro_nao_forcado. O anotador vê apenas "Erro" e "Winner" — ao selecionar
 * "Erro", gravamos 'erro_nao_forcado'.
 */
export function collapseTipoOptions(
  baseOptions: ReturnType<typeof getTipoOptions>,
  collapseErrorTypes: boolean,
): RallyTipo[] {
  if (!collapseErrorTypes) return baseOptions;
  const seen = new Set<string>();
  return baseOptions.filter(opt => {
    const key = (opt === 'erro_forcado' || opt === 'erro_nao_forcado') ? 'erro_nao_forcado' : opt;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(opt => (opt === 'erro_forcado' ? 'erro_nao_forcado' : opt) as typeof opt);
}
