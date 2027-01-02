import type { HelpPerfilMeta } from './types';
import { ATLETA_META } from './atleta/meta';
import { TREINADOR_META } from './treinador/meta';
import { GESTOR_META } from './gestor/meta';
import { RESPONSAVEL_META } from './responsavel/meta';
import { ANOTADOR_META } from './anotador/meta';

/** Manifesto agregado de metadados puros por perfil (sem imports de MDX). */
export const HELP_PERFIL_META: readonly HelpPerfilMeta[] = [
  ATLETA_META,
  TREINADOR_META,
  GESTOR_META,
  RESPONSAVEL_META,
  ANOTADOR_META,
];

export function findHelpPerfilMeta(slug: string): HelpPerfilMeta | null {
  return HELP_PERFIL_META.find((perfil) => perfil.slug === slug) ?? null;
}
