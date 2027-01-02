import { NextRequest, NextResponse } from 'next/server';
import { CreateMatchInputSchema } from '@/schemas/contracts';
import { createMatch } from '@/services/matchService';
import { validatedRequest } from '@/lib/api.logic';
import { logger } from '@/lib/logger';
import { assertCtMembership } from './match-ct-access.logic';
import { assertCanCreateMatch } from './match-create-guard.logic';
import { createMatchWithDuplicateCheck } from './match-create-with-duplicate-check.logic';
import { createEventTemplate } from '@/services/match-template-create.logic';
import { resolveOrCreateAnnotation } from '@/services/match-resolve-annotation.logic';
import { resolveMatchCtId } from '@/services/match-ct-id.logic';
import { findDuplicateMatch } from '@/services/match-duplicate.service';
import { ConflictError } from '@/lib/errors';
import { getActor } from '@/services/accessService';
import { invalidateRelatedBillingActors } from '@/services/billing-cache-cascade.logic';
import { checkMatchCreationQuota } from './match-billing-quota.logic';
import { assertCtWritable, invalidateCtAccessCache } from '@/services/ct-billing-guard';
import type { RLSUser } from '@/lib/rls-context';

function handlePostMatchError(error: unknown): NextResponse {
  logger.error('[MATCHES POST]', error);
  const err = error as { code?: string; name?: string; message?: string; details?: unknown; status?: number };
  if (err.code === 'CONFLICT' || err.name === 'ConflictError') {
    return NextResponse.json({ error: 'CONFLICT', message: err.message ?? 'Conflito', details: err.details }, { status: 409 });
  }
  if (err.name === 'ApiError' || err.code) {
    return NextResponse.json({ error: err.code ?? 'API_ERROR', message: err.message ?? 'Erro na API', details: err.details }, { status: err.status ?? 500 });
  }
  return NextResponse.json({ error: 'INTERNAL_ERROR', message: 'Erro ao criar partida' }, { status: 500 });
}

async function assertNoDuplicateTemplate(
  input: Parameters<typeof createMatch>[0],
  currentUserId: string,
): Promise<void> {
  const duplicate = await findDuplicateMatch(
    input.player1Id, input.player2Id, input.scheduledAt ?? null, input.matchType ?? 'SINGLES',
    input.player1PartnerId ?? undefined, input.player2PartnerId ?? undefined, undefined, currentUserId,
    { includeTemplates: true },
  );
  if (!duplicate) return;
  throw new ConflictError('Partida duplicada', {
    id: duplicate.id, playerP1: duplicate.player1?.name, playerP2: duplicate.player2?.name,
    matchType: duplicate.matchType, scheduledAt: duplicate.scheduledAt,
  });
}

async function createMatchRecord(
  input: Parameters<typeof createMatch>[0] & { isPublicTemplate?: boolean; isTemplate?: boolean; sourceMatchId?: string | null },
  currentUserId: string,
  user: RLSUser,
  force?: boolean,
) {
  if (input.isPublicTemplate || input.isTemplate) {
    if (!force) await assertNoDuplicateTemplate(input, currentUserId);
    return createEventTemplate(input, currentUserId, user);
  }
  if (input.sourceMatchId) {
    const actor = typeof getActor === 'function' ? await getActor(currentUserId).catch(() => null) : null;
    if (!actor) throw new Error('FORBIDDEN');
    const result = await resolveOrCreateAnnotation(input.sourceMatchId, actor, 'create', input.ctId ?? null);
    return result.match;
  }
  return force ? createMatch(input, currentUserId) : createMatchWithDuplicateCheck(input, currentUserId);
}

export async function postMatchResponse(
  request: NextRequest,
  user: RLSUser | null | undefined,
): Promise<NextResponse> {
  try {
    const { force, ...input } = await validatedRequest(request, CreateMatchInputSchema);
    const currentUserId = user?.id;
    const resolvedCtId = resolveMatchCtId(user, input.ctId);
    input.ctId = resolvedCtId;
    await assertCanCreateMatch(user, input);
    await assertCtMembership(resolvedCtId, currentUserId, { isPoolAnnotation: Boolean(input.sourceMatchId) });
    const readOnlyResp = await assertCtWritable(resolvedCtId);
    if (readOnlyResp) return readOnlyResp;
    logger.match.created(currentUserId ?? 'anonymous');

    if (!currentUserId) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Token de acesso requerido' }, { status: 401 });
    }
    const quota = await checkMatchCreationQuota(currentUserId, user);
    if (!quota.allowed) {
      return NextResponse.json({ error: 'PAYMENT_REQUIRED', code: 'TRIAL_EXPIRED', message: quota.message }, { status: 402 });
    }

    const record = await createMatchRecord(input, currentUserId, user, force);
    if (resolvedCtId) invalidateCtAccessCache(resolvedCtId);
    void invalidateRelatedBillingActors(currentUserId);
    return NextResponse.json({ data: record, ...(record && typeof record === 'object' ? record : {}) }, { status: 201 });
  } catch (error) {
    return handlePostMatchError(error);
  }
}
