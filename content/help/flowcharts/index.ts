import type { ProfileFlowchart } from '../flowchart-types';
import { ANOTADOR_FLOWCHART } from './anotador';
import { ATLETA_FLOWCHART } from './atleta';
import { ESPECTADOR_FLOWCHART } from './espectador';
import { GESTOR_FLOWCHART } from './gestor';
import { RESPONSAVEL_FLOWCHART } from './responsavel';
import { TREINADOR_FLOWCHART } from './treinador';

/** Fluxogramas puros por slug de perfil (sem imports de MDX — seguro em Client/Jest). */
export const HELP_FLOWCHARTS: Readonly<Record<string, ProfileFlowchart>> = {
  gestor: GESTOR_FLOWCHART,
  responsavel: RESPONSAVEL_FLOWCHART,
  treinador: TREINADOR_FLOWCHART,
  atleta: ATLETA_FLOWCHART,
  anotador: ANOTADOR_FLOWCHART,
  espectador: ESPECTADOR_FLOWCHART,
};

export function findHelpFlowchart(perfilSlug: string): ProfileFlowchart | null {
  return HELP_FLOWCHARTS[perfilSlug] ?? null;
}
