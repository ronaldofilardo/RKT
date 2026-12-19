import type { HelpMdxComponent, HelpPerfilContent } from '../types';
import { ESPECTADOR_META } from './meta';
import partidasPublicas from './partidas-publicas.mdx';
import aoVivo from './ao-vivo.mdx';
import minhasAnotacoes from './minhas-anotacoes.mdx';

const ESPECTADOR_COMPONENTS: Record<string, HelpMdxComponent> = {
  'partidas-publicas': partidasPublicas,
  'ao-vivo': aoVivo,
  'minhas-anotacoes': minhasAnotacoes,
};

/** Conteúdo do perfil Espectador (espelha `buildMenu` para `ESPECTADOR`). */
export const espectadorContent: HelpPerfilContent = {
  slug: ESPECTADOR_META.slug,
  title: ESPECTADOR_META.title,
  roadmap: ESPECTADOR_META.roadmap,
  articles: ESPECTADOR_META.articles.map((article) => ({
    ...article,
    Component: ESPECTADOR_COMPONENTS[article.slug],
  })),
};
