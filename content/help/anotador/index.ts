import type { HelpMdxComponent, HelpPerfilContent } from '../types';
import { ANOTADOR_META } from './meta';
import inicio from './inicio.mdx';
import historico from './historico.mdx';
import partidasAnotadas from './partidas-anotadas.mdx';
import aoVivo from './ao-vivo.mdx';
import aguardando from './aguardando.mdx';
import partidasPublicas from './partidas-publicas.mdx';
import atletas from './atletas.mdx';
import novaPartida from './nova-partida.mdx';

const ANOTADOR_COMPONENTS: Record<string, HelpMdxComponent> = {
  inicio,
  historico,
  'partidas-anotadas': partidasAnotadas,
  'ao-vivo': aoVivo,
  aguardando,
  'partidas-publicas': partidasPublicas,
  atletas,
  'nova-partida': novaPartida,
};

/** Conteúdo do perfil Anotador (espelha `buildMenu` para `ANOTADOR`). */
export const anotadorContent: HelpPerfilContent = {
  slug: ANOTADOR_META.slug,
  title: ANOTADOR_META.title,
  roadmap: ANOTADOR_META.roadmap,
  articles: ANOTADOR_META.articles.map((article) => ({
    ...article,
    Component: ANOTADOR_COMPONENTS[article.slug],
  })),
};
