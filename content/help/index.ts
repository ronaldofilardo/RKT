import type { HelpMdxComponent, HelpPerfilContent, HelpReferencia } from './types';
import { HELP_REFERENCIA_META } from './referencia-meta';
import { atletaContent } from './atleta';
import { treinadorContent } from './treinador';
import { gestorContent } from './gestor';
import { responsavelContent } from './responsavel';
import { espectadorContent } from './espectador';
import { anotadorContent } from './anotador';
import guiaScoring from './referencia/guia-scoring.mdx';
import estatisticasAvancadas from './referencia/estatisticas-avancadas.mdx';
import timeline from './referencia/timeline.mdx';
import glosario from './referencia/glosario.mdx';
import faq from './referencia/faq.mdx';

export type { HelpArticle, HelpPerfilContent, HelpMdxComponent, HelpReferencia } from './types';
export { HELP_REFERENCIA_META } from './referencia-meta';
export type { HelpReferenciaMeta } from './referencia-meta';

/** Manifesto agregado dos conteúdos por perfil (ordem de exibição na Central). */
export const HELP_PERFIL_CONTENT: HelpPerfilContent[] = [
  atletaContent,
  treinadorContent,
  gestorContent,
  responsavelContent,
  espectadorContent,
  anotadorContent,
];

const REFERENCIA_COMPONENTS: Record<string, HelpMdxComponent> = {
  'guia-scoring': guiaScoring,
  'estatisticas-avancadas': estatisticasAvancadas,
  timeline,
  glosario,
  faq,
};

/** Páginas de referência transversais (válidas para todos os perfis). */
export const HELP_REFERENCIA: HelpReferencia[] = HELP_REFERENCIA_META.map((item) => ({
  slug: item.slug,
  title: item.title,
  description: item.description,
  Component: REFERENCIA_COMPONENTS[item.slug],
}));

export function findHelpPerfil(slug: string): HelpPerfilContent | null {
  return HELP_PERFIL_CONTENT.find((perfil) => perfil.slug === slug) ?? null;
}

export function findHelpReferencia(slug: string): HelpReferencia | null {
  return HELP_REFERENCIA.find((pagina) => pagina.slug === slug) ?? null;
}
