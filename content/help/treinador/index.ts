import type { HelpMdxComponent, HelpPerfilContent } from '../types';
import { TREINADOR_META } from './meta';
import inicio from './inicio.mdx';
import historico from './historico.mdx';
import partidasAnotadas from './partidas-anotadas.mdx';
import aoVivo from './ao-vivo.mdx';
import meusAtletas from './meus-atletas.mdx';
import solicitacoes from './solicitacoes.mdx';
import relatorios from './relatorios.mdx';
import partidasPublicas from './partidas-publicas.mdx';
import novaPartida from './nova-partida.mdx';
import financeiro from './financeiro.mdx';

const TREINADOR_COMPONENTS: Record<string, HelpMdxComponent> = {
  inicio,
  historico,
  'partidas-anotadas': partidasAnotadas,
  'ao-vivo': aoVivo,
  'meus-atletas': meusAtletas,
  solicitacoes,
  relatorios,
  'partidas-publicas': partidasPublicas,
  'nova-partida': novaPartida,
  financeiro,
};

/** Conteúdo do perfil Treinador (espelha `buildMenu` em `TREINADOR_AVULSO` e `TREINADOR_CLUBE`). */
export const treinadorContent: HelpPerfilContent = {
  slug: TREINADOR_META.slug,
  title: TREINADOR_META.title,
  roadmap: TREINADOR_META.roadmap,
  articles: TREINADOR_META.articles.map((article) => ({
    ...article,
    Component: TREINADOR_COMPONENTS[article.slug],
  })),
};
