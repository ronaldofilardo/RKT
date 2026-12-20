import { perfilSlugForArea } from './help-perfil.logic';

const ROUTE_TO_ARTICLE: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  anotador: {
    '/scoring': 'nova-partida',
    '/match/new': 'nova-partida',
    '/aguardandoanotador': 'aguardando',
    '/partidasaovivo': 'ao-vivo',
    '/partidas-publicas': 'partidas-publicas',
    '/partidasanotadas': 'partidas-anotadas',
    '/historico': 'historico',
    '/atletas': 'atletas',
    '/dashboard': 'inicio',
  },
  treinador: {
    '/scoring': 'nova-partida',
    '/match/new': 'nova-partida',
    '/treinador/solicitacoes': 'solicitacoes',
    '/atletas': 'meus-atletas',
    '/partidasaovivo': 'ao-vivo',
    '/partidas-publicas': 'partidas-publicas',
    '/partidasanotadas': 'partidas-anotadas',
    '/historico': 'historico',
    '/relatorios': 'relatorios',
    '/dashboard': 'inicio',
  },
  atleta: {
    '/scoring': 'nova-partida',
    '/match/new': 'nova-partida',
    '/atleta/clubes': 'clubes',
    '/partidas-publicas': 'partidas-publicas',
    '/historico': 'minhas-partidas',
    '/relatorios': 'relatorios',
    '/dashboard': 'inicio',
  },
  gestor: { '/gestor': 'visao-geral' },
  responsavel: { '/responsavel': 'meus-dependentes', '/historico': 'partidas-dos-dependentes' },
  espectador: {
    '/partidas-publicas': 'partidas-publicas',
    '/partidasaovivo': 'ao-vivo',
    '/partidasanotadas': 'minhas-anotacoes',
  },
};

const SCORING_PATH_RE = /^\/match\/[^/]+\/scoring(?:\/|$)/;
const REPORT_PATH_RE = /^\/match\/[^/]+\/report(?:\/|$)/;

/** Resolve o artigo da Academy mais próximo para a rota e área ativas; fallback `/help`. */
export function resolveHelpHref(pathname?: string | null, area?: string | null): string {
  const slug = perfilSlugForArea(area);
  if (!slug || !pathname) return '/help';
  if (REPORT_PATH_RE.test(pathname)) return '/help/estatisticas-avancadas';
  const key = SCORING_PATH_RE.test(pathname) ? '/scoring' : pathname;
  const article = ROUTE_TO_ARTICLE[slug]?.[key];
  return article ? `/help/${slug}/${article}` : '/help';
}
