import type { HelpMdxComponent, HelpPerfilContent } from '../types';
import { ATLETA_META } from './meta';
import inicio from './inicio.mdx';
import minhasPartidas from './minhas-partidas.mdx';
import novaPartida from './nova-partida.mdx';
import meusAvulsos from './meus-avulsos.mdx';
import partidasPublicas from './partidas-publicas.mdx';
import relatorios from './relatorios.mdx';
import estatisticas from './estatisticas.mdx';
import meuTreinador from './meu-treinador.mdx';
import clubes from './clubes.mdx';
import responsaveis from './responsaveis.mdx';

const ATLETA_COMPONENTS: Record<string, HelpMdxComponent> = {
  inicio,
  'minhas-partidas': minhasPartidas,
  'nova-partida': novaPartida,
  'meus-avulsos': meusAvulsos,
  'partidas-publicas': partidasPublicas,
  relatorios,
  estatisticas,
  'meu-treinador': meuTreinador,
  clubes,
  responsaveis,
};

/** Conteúdo do perfil Atleta (espelha `buildMenu` nas 4 combinações de `atletaItems`). */
export const atletaContent: HelpPerfilContent = {
  slug: ATLETA_META.slug,
  title: ATLETA_META.title,
  roadmap: ATLETA_META.roadmap,
  articles: ATLETA_META.articles.map((article) => ({
    ...article,
    Component: ATLETA_COMPONENTS[article.slug],
  })),
};
