import { ANOTADOR_META } from '@content/help/anotador/meta';
import { ATLETA_META } from '@content/help/atleta/meta';
import { ESPECTADOR_META } from '@content/help/espectador/meta';
import type { DiagramNode } from '@content/help/flowchart-types';
import { HELP_FLOWCHARTS } from '@content/help/flowcharts';
import { GESTOR_META } from '@content/help/gestor/meta';
import { RESPONSAVEL_META } from '@content/help/responsavel/meta';
import { TREINADOR_META } from '@content/help/treinador/meta';
import type { HelpArticleMeta, HelpPerfilMeta } from '@content/help/types';

const FORBIDDEN_PATTERN = /\/admin|\/suporte|\/api\/|asaas|webhook/i;

const PERFIS: ReadonlyArray<{ name: string; meta: HelpPerfilMeta }> = [
  { name: 'gestor', meta: GESTOR_META },
  { name: 'responsavel', meta: RESPONSAVEL_META },
  { name: 'treinador', meta: TREINADOR_META },
  { name: 'atleta', meta: ATLETA_META },
  { name: 'anotador', meta: ANOTADOR_META },
  { name: 'espectador', meta: ESPECTADOR_META },
];

const isClean = (value?: string) => !FORBIDDEN_PATTERN.test(value ?? '');
const hasAnchor = (article: HelpArticleMeta | undefined, anchor?: string) =>
  !anchor || (article?.anchors ?? []).some((item) => item.id === anchor);
const checkNode = (name: string, articles: Map<string, HelpArticleMeta>, node: DiagramNode) => {
  const article = articles.get(node.articleSlug ?? '');
  return {
    name,
    id: node.id,
    hasValidSlug: !node.articleSlug || Boolean(article),
    hasValidAnchor: hasAnchor(article, node.anchor),
    noHrefOnSoon: !(article?.soon === true && Boolean(node.panelHref)),
    isCleanHref: isClean(node.panelHref),
    isCleanSummary: isClean(node.summary),
  };
};

const ALL_NODES = PERFIS.flatMap(({ name, meta }) => {
  const articles = new Map(meta.articles.map((article) => [article.slug, article]));
  return HELP_FLOWCHARTS[name].nodes.map((node) => checkNode(name, articles, node));
});

describe('integridade e sigilo dos fluxogramas da Academy', () => {
  it.each(PERFIS)('$name possui fluxograma válido com IDs únicos e arestas', ({ name }) => {
    const chart = HELP_FLOWCHARTS[name];
    expect(chart).toBeDefined();
    expect(chart.nodes.length).toBeGreaterThan(0);
    expect(chart.edges.length).toBeGreaterThan(0);
    const ids = new Set(chart.nodes.map((node) => node.id));
    expect(ids.size).toBe(chart.nodes.length);
  });

  it.each(ALL_NODES)('$name/$id referencia slug e âncora válidos, respeita soon e sigilo', (item) => {
    expect(item.hasValidSlug).toBe(true);
    expect(item.hasValidAnchor).toBe(true);
    expect(item.noHrefOnSoon).toBe(true);
    expect(item.isCleanHref).toBe(true);
    expect(item.isCleanSummary).toBe(true);
  });
});
