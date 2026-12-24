import type { Actor, MatchAccess } from './types';
import { activeCtIds } from './scope';

function intersectsAny(targetIds: readonly string[] | undefined, allowedIds: readonly string[]): boolean {
  return Boolean(targetIds?.some((id) => allowedIds.includes(id)));
}

function matchesCtScope(match: MatchAccess, ctIds: string[]): boolean {
  if (ctIds.length === 0) return false;
  if (match.ctId && ctIds.includes(match.ctId)) return true;
  return intersectsAny(match.participantCtIds, ctIds);
}

function isMatchAnnotator(actor: Actor, match: MatchAccess): boolean {
  return match.createdByUserId === actor.userId || Boolean(match.annotatorUserIds?.includes(actor.userId));
}

/**
 * Determina se o usuário autenticado está diretamente envolvido na partida.
 * Se false, qualquer atleta menor terá seu nome obrigatoriamente randomizado.
 */
export function isDirectlyInvolvedInMatch(
  actor: Actor | null | undefined,
  match: MatchAccess,
): boolean {
  if (!actor || !actor.isActive) return false;
  const participants = match.participantPlayerIds ?? [];

  if (actor.athletePlayerId && participants.includes(actor.athletePlayerId)) return true;
  if (intersectsAny(actor.guardianOfPlayerIds, participants)) return true;
  if (matchesCtScope(match, activeCtIds(actor, 'GESTOR'))) return true;
  if (intersectsAny(actor.followedPlayerIds, participants)) return true;
  if (isMatchAnnotator(actor, match) && matchesCtScope(match, activeCtIds(actor, 'TREINADOR'))) return true;
  return false;
}
