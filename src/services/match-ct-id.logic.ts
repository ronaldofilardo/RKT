import type { RLSUser } from '@/lib/rls-storage.logic';

export type MatchCtUser = Pick<RLSUser, 'contextId' | 'activeArea'> | null | undefined;

const NON_CT_CONTEXT_IDS = new Set([
  'PARTICULAR',
  'RESPONSAVEL',
  'ATLETA_PESSOAL',
  'PLATAFORMA',
  'ANOTADOR',
]);

const NON_CT_AREAS = new Set([
  'TREINADOR_AVULSO',
  'ATLETA',
  'RESPONSAVEL',
  'ANOTADOR',
  'SUPORTE',
  'ADMIN',
]);

/** Identifica sentinelas de sessão que não representam um TrainingCenter real. */
export function isNonCtContextId(contextId: string | null | undefined): boolean {
  return Boolean(contextId && NON_CT_CONTEXT_IDS.has(contextId));
}

function normalizeCtId(raw: string): string {
  const withoutRole = raw.split('::')[0];
  return withoutRole.startsWith('ct_') ? withoutRole.slice(3) : withoutRole;
}

/**
 * Resolve o `ctId` soberano de uma partida/cartaz na criação (Fase C do plano).
 *
 * - Contextos não-CT (`PARTICULAR`, `RESPONSAVEL`, `ATLETA_PESSOAL`, `PLATAFORMA`,
 *   `ANOTADOR`) ou áreas pessoais ativas → `null` (nunca herda vínculo de CT);
 * - contexto de CT preenchido → `ctId` normalizado (sem prefixo `ct_` nem sufixo `::ROLE`);
 * - token sem `contextId` → `fallbackCtId` se válido (compatibilidade com tokens legados).
 *
 * É o único ponto que decide `ctId` de `POST /api/matches`, `createEventTemplate` e
 * `createAnnotationFromTemplate`: o valor gravado precisa bater com o filtro de lista
 * (`buildMatchListWhere`) para a partida não "desaparecer" do próprio criador.
 */
export function resolveMatchCtId(
  user: MatchCtUser,
  fallbackCtId?: string | null,
): string | null {
  if (isNonCtContextId(user?.contextId)) return null;
  if (user?.activeArea && NON_CT_AREAS.has(user.activeArea)) return null;
  if (user?.contextId) return normalizeCtId(user.contextId);
  return fallbackCtId && !isNonCtContextId(fallbackCtId) ? normalizeCtId(fallbackCtId) : null;
}

/**
 * Resolve o `ctId` das rotas de anotação (`/annotate` e `/pool/[templateId]/annotate`),
 * onde não há `ctId` de fallback:
 *
 * - `null` → contexto `PARTICULAR` ativo: força a derivada sem CT. Corrige o bug em que
 *   `resolveDerivedCtId` caía em `template.ctId` e gravava o CT do cartaz mesmo no modo
 *   Particular — a anotação sumia da lista do criador e `canAnnotateMatch` devolvia 403;
 * - `undefined` → token sem contexto: mantém a inferência de `template.ctId` restrita a
 *   membros ativos do CT (ex.: atleta anotando cartaz do clube mantém o vínculo);
 * - `string` → contexto de CT ativo.
 */
export function resolveAnnotationCtId(user: MatchCtUser): string | null | undefined {
  if (!user?.contextId) return undefined;
  return resolveMatchCtId(user);
}
