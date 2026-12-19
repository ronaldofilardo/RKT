import { ANOTADOR_META } from '@content/help/anotador/meta';
import { ATLETA_META } from '@content/help/atleta/meta';
import { ESPECTADOR_META } from '@content/help/espectador/meta';
import { GESTOR_META } from '@content/help/gestor/meta';
import { RESPONSAVEL_META } from '@content/help/responsavel/meta';
import { TREINADOR_META } from '@content/help/treinador/meta';
import type { HelpPerfilMeta } from '@content/help/types';
import type { MenuContext } from '@/core/access/menu-types';
import { extractMenuCoverage, findCoverageGaps } from '../academy-coverage.logic';

function ctx(over: Partial<MenuContext> = {}): MenuContext {
  return {
    isActive: true,
    mustChangePassword: false,
    canOperate: false,
    isAdmin: false,
    isSuporte: false,
    gestor: null,
    coach: null,
    athlete: null,
    ...over,
  };
}

interface PerfilCase {
  name: string;
  meta: HelpPerfilMeta;
  contexts: readonly MenuContext[];
}

const PERFIL_CASES: readonly PerfilCase[] = [
  {
    name: 'gestor',
    meta: GESTOR_META,
    contexts: [ctx({ activeArea: 'GESTOR', gestor: { ctIds: ['ct-1'], ctStatus: 'ACTIVE' } })],
  },
  {
    name: 'atleta',
    meta: ATLETA_META,
    contexts: [
      ctx({ activeArea: 'ATLETA', athlete: { playerId: 'p1', ctIds: [], isMinor: false } }),
      ctx({ activeArea: 'ATLETA', athlete: { playerId: 'p2', ctIds: ['ct-1'], isMinor: false } }),
      ctx({ activeArea: 'ATLETA', athlete: { playerId: 'p3', ctIds: [], isMinor: true } }),
      ctx({ activeArea: 'ATLETA', athlete: { playerId: 'p4', ctIds: ['ct-1'], isMinor: true } }),
    ],
  },
  {
    name: 'treinador',
    meta: TREINADOR_META,
    contexts: [
      ctx({ activeArea: 'TREINADOR_AVULSO', coach: { ctIds: [] } }),
      ctx({ activeArea: 'TREINADOR_CLUBE', coach: { ctIds: ['ct-1'] } }),
    ],
  },
  {
    name: 'responsavel',
    meta: RESPONSAVEL_META,
    contexts: [ctx({ activeArea: 'RESPONSAVEL', isGuardian: true })],
  },
  {
    name: 'espectador',
    meta: ESPECTADOR_META,
    contexts: [ctx({ activeArea: 'ESPECTADOR' })],
  },
  {
    name: 'anotador',
    meta: ANOTADOR_META,
    contexts: [ctx({ activeArea: 'ANOTADOR', canOperate: true })],
  },
];

const ALL_ROADMAP_STEPS = PERFIL_CASES.flatMap(({ name, meta }) => {
  const slugs = new Set(meta.articles.map((article) => article.slug));
  return (meta.roadmap ?? []).map((step) => ({ name, slug: step.slug, step: step.step, valid: slugs.has(step.slug) }));
});

describe('cobertura Academy × buildMenu (todos os 6 perfis)', () => {
  it.each(PERFIL_CASES)('$name cobre 100% do menu sem lacunas, órfãos ou divergência de soon', ({ meta, contexts }) => {
    const gaps = findCoverageGaps(extractMenuCoverage(contexts), meta.articles);
    expect(gaps).toEqual({ missingKeys: [], orphanKeys: [], soonMismatch: [] });
  });

  it.each(ALL_ROADMAP_STEPS)('$name passo $step aponta para artigo existente ($slug)', ({ valid }) => {
    expect(valid).toBe(true);
  });
});
