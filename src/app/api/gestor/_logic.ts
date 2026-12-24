import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { getActor } from '@/services/accessService';
import { NextResponse } from 'next/server';

export async function getGestorCtIds(request: Request | any): Promise<string[]> {
  const req = request as any;
  const user = await getAccessUserFromRequest(req);
  if (!user) return [];

  const actor = await getActor(user.id, user.contextId, undefined, user.activeArea);
  if (!actor || !actor.isActive) return [];

  return actor.memberships
    .filter((m: any) => m.kind === 'GESTOR' && m.status === 'ACTIVE' && !!m.ctId)
    .map((m: any) => m.ctId as string);
}

export async function getGestorCtId(request: Request | any): Promise<string | null> {
  const req = request as any;
  const user = await getAccessUserFromRequest(req);
  if (!user) return null;

  const actor = await getActor(user.id, user.contextId, undefined, user.activeArea);
  if (!actor || !actor.isActive) return null;

  const ids = actor.memberships
    .filter((m: any) => m.kind === 'GESTOR' && m.status === 'ACTIVE' && !!m.ctId)
    .map((m: any) => m.ctId as string);
  if (ids.length === 0) return null;

  const rawCtx = user.contextId ?? null;
  const normalizedCtx = rawCtx?.startsWith('ct_') ? rawCtx.slice(3) : rawCtx;
  if (normalizedCtx && ids.includes(normalizedCtx)) return normalizedCtx;
  return ids[0] ?? null;
}

export function denyGestor(message: string): NextResponse {
  return NextResponse.json({ error: 'FORBIDDEN', message }, { status: 403 });
}
