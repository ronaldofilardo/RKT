import { ADMIN, AJUDA, DADOS_PESSOAIS, FINANCEIRO, GESTAO, GESTAO_FINANCEIRO, OPERACAO, RESPONSAVEL_ITEMS, SAIR, SUPORTE, TORNEIOS, TREINADOR, atletaItems } from './menu-items';
import { hasHelpContent } from '@/core/help/help-perfil.logic';
import type { MenuContext, MenuItem, MenuSection, MenuSectionKey } from './menu-types';

function section(key: MenuSectionKey, title: string, items: readonly MenuItem[]): MenuSection {
  return { key, title, items: items.map((item) => ({ ...item })) };
}

function canSeeOperation(ctx: MenuContext): boolean {
  return ctx.canOperate && !ctx.coach && !(ctx.gestor?.ctStatus === 'ACTIVE') && !ctx.isAdmin && !ctx.isSuporte;
}

const AREAS_WITHOUT_PERSONAL_DATA = new Set<string>(['ADMIN', 'SUPORTE', 'GESTOR']);

function footerItems(ctx: MenuContext, area?: string | null): MenuItem[] {
  const showPersonal = area ? !AREAS_WITHOUT_PERSONAL_DATA.has(area) : !(ctx.isAdmin || ctx.isSuporte || ctx.gestor);
  const showHelp = area ? hasHelpContent(area) : !(ctx.isAdmin || ctx.isSuporte);
  const items: MenuItem[] = [];
  if (showPersonal) items.push(DADOS_PESSOAIS);
  if (showHelp) items.push(AJUDA);
  items.push(SAIR);
  return items;
}

function dedupeKeepLast(sections: MenuSection[]): MenuSection[] {
  const seen = new Set<string>();
  const result: MenuSection[] = [];
  for (const current of [...sections].reverse()) {
    const items = current.items.filter((item) => {
      if (seen.has(item.key)) return false;
      seen.add(item.key);
      return true;
    });
    if (items.length > 0) result.unshift({ ...current, items });
  }
  return result;
}

function coachItems(isClub: boolean): MenuItem[] {
  const items = TREINADOR.filter((i) => !(isClub && i.key === 'treinador-solicitacoes'))
    .map((i) => (i.key === 'treinador-atletas' && isClub ? { ...i, label: 'Atletas' } : { ...i }));
  return [...items, FINANCEIRO];
}

function resolveAreaSection(ctx: MenuContext, area: string): MenuSection | null {
  const builders: Record<string, () => MenuSection | null> = {
    ATLETA: () => (ctx.athlete ? section('atleta', 'Atleta', atletaItems(ctx.athlete)) : null),
    TREINADOR_AVULSO: () => (ctx.coach ? section('treinador', 'Treinador', coachItems(false)) : null),
    TREINADOR_CLUBE: () => (ctx.coach ? section('treinador', 'Treinador', coachItems(true)) : null),
    GESTOR: () => (ctx.gestor?.ctStatus === 'ACTIVE' ? section('gestao', 'Gestão do Clube', [...GESTAO, TORNEIOS, GESTAO_FINANCEIRO]) : null),
    ANOTADOR: () => (ctx.canOperate ? section('operacao', 'Operação', OPERACAO) : null),
    ADMIN: () => (ctx.isAdmin ? section('admin', 'Admin', [ADMIN]) : null),
    SUPORTE: () => (ctx.isSuporte ? section('suporte', 'Suporte', SUPORTE) : null),
    RESPONSAVEL: () => (ctx.isGuardian ? section('responsavel', 'Responsável Legal', RESPONSAVEL_ITEMS) : null),
  };
  return builders[area]?.() ?? null;
}

function buildMenuForArea(ctx: MenuContext, area: string): MenuSection[] {
  const areaSection = resolveAreaSection(ctx, area);
  const sections: MenuSection[] = areaSection ? [areaSection] : [];
  sections.push(section('rodape', 'Conta', footerItems(ctx, area)));
  return dedupeKeepLast(sections);
}

export function buildMenu(ctx: MenuContext): MenuSection[] {
  if (!ctx.isActive || ctx.mustChangePassword) return [];
  if (ctx.activeArea) return buildMenuForArea(ctx, ctx.activeArea);

  const sections: MenuSection[] = [];
  if (canSeeOperation(ctx)) sections.push(section('operacao', 'Operação', OPERACAO));
  if (ctx.athlete) sections.push(section('atleta', 'Atleta', atletaItems(ctx.athlete)));
  if (ctx.coach) sections.push(section('treinador', 'Treinador', coachItems(Boolean(ctx.coach.ctIds?.length))));
  if (ctx.gestor?.ctStatus === 'ACTIVE') sections.push(section('gestao', 'Gestão do Clube', [...GESTAO, TORNEIOS, GESTAO_FINANCEIRO]));
  if (ctx.isGuardian) sections.push(section('responsavel', 'Responsável Legal', RESPONSAVEL_ITEMS));
  if (ctx.isSuporte) sections.push(section('suporte', 'Suporte', SUPORTE));
  if (ctx.isAdmin) sections.push(section('admin', 'Admin', [ADMIN]));
  sections.push(section('rodape', 'Conta', footerItems(ctx)));
  return dedupeKeepLast(sections);
}
