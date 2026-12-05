import { NextRequest, NextResponse } from 'next/server';
import type { ZodType } from 'zod';
import { getProfiles } from '@/core/access';
import { withAccessHandler, type AccessContext } from '@/lib/access-handler';
import { reportApiError } from '@/lib/api.logic';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { logger } from '@/lib/logger';
import { writeAuditLog } from '@/services/audit-log.service';

export interface AuditGuardContext {
  user: AccessContext['user'];
  actor: AccessContext['actor'];
  activeProfile: 'ADMIN' | 'SUPORTE';
}

export interface LogAuditViewOptions {
  cursor?: string; action?: string; hasSensitiveFilter: boolean; initial?: boolean; meta?: Record<string, unknown>;
}

/** Guard das rotas `/api/admin/audit/*`: exige `ADMIN` ou `SUPORTE` (rejeita `GESTOR` na Fase 5). */
export function withAuditReadGuard<T>(
  request: NextRequest,
  schema: ZodType<T, any, any>,
  handler: (ctx: AuditGuardContext, query: T) => Promise<NextResponse>,
): Promise<Response> {
  return withAccessHandler(request, 'audit:read', null, async ({ user, actor }) => {
    const profiles = getProfiles(actor);
    const activeProfile = profiles.includes('ADMIN') ? 'ADMIN' : profiles.includes('SUPORTE') ? 'SUPORTE' : null;
    if (!activeProfile) {
      return NextResponse.json({ error: 'FORBIDDEN', message: 'Acesso restrito a ADMIN e SUPORTE' }, { status: 403 });
    }
    const raw = Object.fromEntries([...request.nextUrl.searchParams.entries()].filter(([, v]) => v !== ''));
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Parâmetros de consulta inválidos' }, { status: 400 });
    }
    try {
      return await handler({ user, actor, activeProfile }, parsed.data);
    } catch (error) {
      logger.error('[ADMIN AUDIT GET]', error);
      return reportApiError(error);
    }
  });
}

/** Registra `AUDIT_VIEWED` em consultas sensíveis sem paginação por cursor e fora de `action=AUDIT_VIEWED`. */
export async function maybeLogAuditViewed(
  request: NextRequest,
  ctx: AuditGuardContext,
  resourceType: string,
  opts: LogAuditViewOptions,
): Promise<void> {
  if (opts.cursor || opts.action === 'AUDIT_VIEWED' || (!opts.hasSensitiveFilter && !opts.initial)) return;
  await writeAuditLog({
    actorUserId: ctx.user.id, actorProfile: ctx.activeProfile, action: 'AUDIT_VIEWED', resourceType,
    ipHash: hashIp(extractClientIp(request)), userAgent: request.headers.get('user-agent'), meta: opts.meta,
  });
}
