import type { HelpMdxComponent, HelpPerfilContent } from '../types';
import { GESTOR_META } from './meta';
import visaoGeral from './visao-geral.mdx';
import treinadores from './treinadores.mdx';
import atletas from './atletas.mdx';
import atletasMenor from './atletas-menor.mdx';
import atletasWhatsapp from './atletas-whatsapp.mdx';
import partidas from './partidas.mdx';
import dadosDoClube from './dados-do-clube.mdx';
import torneios from './torneios.mdx';
import financeiro from './financeiro.mdx';

const GESTOR_COMPONENTS: Record<string, HelpMdxComponent> = {
  'visao-geral': visaoGeral,
  treinadores,
  atletas,
  'atletas-menor': atletasMenor,
  'atletas-whatsapp': atletasWhatsapp,
  partidas,
  'dados-do-clube': dadosDoClube,
  torneios,
  financeiro,
};

/** Conteúdo do perfil Gestor (espelha `buildMenu` para `GESTOR` com CT ativo). */
export const gestorContent: HelpPerfilContent = {
  slug: GESTOR_META.slug,
  title: GESTOR_META.title,
  roadmap: GESTOR_META.roadmap,
  articles: GESTOR_META.articles.map((article) => ({
    ...article,
    Component: GESTOR_COMPONENTS[article.slug],
  })),
};
