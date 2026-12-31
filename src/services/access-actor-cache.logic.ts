import { cache as reactCache } from 'react';
import type { Actor } from '@/core/access';
import { prisma } from '@/lib/prisma';
import { SESSION_CACHE_TTL_MS } from '@/lib/session-version.logic';
import { buildActor } from './access-actor.logic';
import { buildActorUserSelect } from './access-select.logic';
import { isDatabaseConnectionError, DatabaseConnectionError } from './access-error.logic';
import { loadTargetExemptionState } from './billing-exemption-eval.service';
import { hasFamilyAdultBeneficiaries } from './family-group.logic';
import { isGrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';

interface CacheEntry {
  actor: Actor | null;
  at: number;
}

const instanceCache = new Map<string, CacheEntry>();

async function loadActorRow(
  userId: string,
  contextId: string | null | undefined,
  now: Date,
  activeArea?: string | null,
): Promise<Actor | null> {
  if (!prisma?.user?.findUnique) {
    return buildActor({
      id: userId, role: 'ANNOTATOR', isActive: true, canOperate: true,
      memberships: [], athleteProfile: null, guardianLinks: [], coachAthleteLinks: [],
    }, now, contextId, activeArea);
  }
  try {
    const row = await prisma.user.findUnique({
      where: { id: userId },
      select: buildActorUserSelect(activeArea),
    });
    if (!row) return null;
    let effectiveRow = row as any;
    if (!effectiveRow.canOperate) {
      const isFamilyHolder = (Array.isArray(effectiveRow.guardianLinks) && effectiveRow.guardianLinks.length > 0)
        || (await hasFamilyAdultBeneficiaries(userId).catch(() => false));
      if (isFamilyHolder) {
        const ex = await loadTargetExemptionState({ userId }, now).catch(() => null);
        if (ex?.accessEvaluation?.active && isGrantedGuardianPlanTier(ex.accessGrant?.grantedPlanTier)) {
          effectiveRow = { ...effectiveRow, canOperate: true };
        }
      }
    }
    return buildActor(effectiveRow, now, contextId, activeArea);
  } catch (err) {
    if (isDatabaseConnectionError(err)) {
      throw new DatabaseConnectionError('Falha transitória ao consultar autorização no banco', err);
    }
    return null;
  }
}

async function resolveCachedActor(
  userId: string,
  contextKey: string,
  activeAreaKey: string,
  now: Date,
): Promise<Actor | null> {
  const key = `${userId}:${contextKey || 'none'}:${activeAreaKey || 'none'}`;
  const hit = instanceCache.get(key);
  if (hit && now.getTime() - hit.at < SESSION_CACHE_TTL_MS) return hit.actor;
  const actor = await loadActorRow(userId, contextKey || null, now, activeAreaKey || null);
  instanceCache.set(key, { actor, at: now.getTime() });
  return actor;
}

const perRequestActor = typeof reactCache === 'function'
  ? reactCache((userId: string, contextKey: string, activeAreaKey: string) =>
      resolveCachedActor(userId, contextKey, activeAreaKey, new Date()))
  : (userId: string, contextKey: string, activeAreaKey: string) =>
      resolveCachedActor(userId, contextKey, activeAreaKey, new Date());

export function getCachedActor(
  userId: string,
  contextId?: string | null,
  now?: Date,
  activeArea?: string | null,
): Promise<Actor | null> {
  // Quando `now` é omitido, deduplica via React.cache() por requisição além do TTL da instância.
  if (!now) {
    return perRequestActor(userId, contextId ?? '', activeArea ?? '');
  }
  return resolveCachedActor(userId, contextId ?? '', activeArea ?? '', now);
}

export function clearActorCache(userId?: string): void {
  if (userId) {
    for (const key of Array.from(instanceCache.keys())) {
      if (key === userId || key.startsWith(`${userId}:`)) instanceCache.delete(key);
    }
  } else {
    instanceCache.clear();
  }
}
