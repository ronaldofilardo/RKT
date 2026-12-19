import type { HelpMdxComponent, HelpPerfilContent } from '../types';
import { RESPONSAVEL_META } from './meta';
import meusDependentes from './meus-dependentes.mdx';
import partidasDosDependentes from './partidas-dos-dependentes.mdx';

const RESPONSAVEL_COMPONENTS: Record<string, HelpMdxComponent> = {
  'meus-dependentes': meusDependentes,
  'partidas-dos-dependentes': partidasDosDependentes,
};

/** Conteúdo do perfil Responsável (espelha `buildMenu` para `RESPONSAVEL`). */
export const responsavelContent: HelpPerfilContent = {
  slug: RESPONSAVEL_META.slug,
  title: RESPONSAVEL_META.title,
  roadmap: RESPONSAVEL_META.roadmap,
  articles: RESPONSAVEL_META.articles.map((article) => ({
    ...article,
    Component: RESPONSAVEL_COMPONENTS[article.slug],
  })),
};
