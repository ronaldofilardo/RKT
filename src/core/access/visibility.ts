import type { Actor, MatchAccess } from './types';
import { activeCtIds } from './scope';

export type { MatchAccess };

export interface ReadMatchOptions {
  /** Gancho futuro: permite que atleta participante leia a anotação oficial designada pelo clube. */
  allowParticipantOfficialRead?: boolean;
  /** Permite que o gestor do CT de um dos atletas participantes acesse o relatório/timeline. */
  allowParticipantClubGestor?: boolean;
  /** D2=A: permite ao atleta participante ler placar e estatísticas sanitizadas (sem comentários/áudios). */
  allowParticipantSanitizedReport?: boolean;
}

function isOwner(actor: Actor, m: MatchAccess): boolean {
  return !!m.createdByUserId && m.createdByUserId === actor.userId;
}

function isOwnerCtGestor(actor: Actor, m: MatchAccess): boolean {
  if (!m.ctId) return false;
  if (actor.activeContextId === 'PARTICULAR') return false;
  if (actor.activeContextId && actor.activeContextId !== m.ctId) return false;
  return activeCtIds(actor, 'GESTOR').includes(m.ctId);
}

function isParticipantClubGestor(actor: Actor, m: MatchAccess): boolean {
  if (actor.activeContextId === 'PARTICULAR') return false;
  const gestorCts = activeCtIds(actor, 'GESTOR');
  if (gestorCts.length === 0) return false;
  const targetCts = actor.activeContextId ? [actor.activeContextId] : gestorCts;
  return targetCts.some((ct) => m.participantCtIds.includes(ct));
}

function isParticipant(actor: Actor, m: MatchAccess): boolean {
  return !!actor.athletePlayerId && m.participantPlayerIds.includes(actor.athletePlayerId);
}

/**
 * Quem pode ler a anotação e seus relatórios (`report:view`). Nega por padrão.
 * Isolamento estrito: apenas o anotador dono e o Gestor ativo do CT dono da anotação.
 */
export function canReadMatch(
  actor: Actor | null | undefined,
  m: MatchAccess,
  options?: ReadMatchOptions,
): boolean {
  if (!actor || !actor.isActive || m.isTemplate) return false;
  if (isOwner(actor, m) || isOwnerCtGestor(actor, m)) return true;
  if (options?.allowParticipantClubGestor && isParticipantClubGestor(actor, m)) return true;
  if (options?.allowParticipantOfficialRead && m.isOfficialClubAnnotation && isParticipant(actor, m)) return true;
  if (options?.allowParticipantSanitizedReport && actor.activeArea === 'ATLETA' && isParticipant(actor, m)) return true;
  return false;
}

const NON_CT_CONTEXTS = new Set(['PARTICULAR', 'RESPONSAVEL', 'ATLETA_PESSOAL', 'PLATAFORMA', 'ANOTADOR']);

/**
 * Quem pode anotar (registrar ponto / alterar estado). Nega por padrão.
 * Isolamento estrito: apenas o anotador dono (`createdByUserId`) e nunca em cartazes (`isTemplate`).
 */
export function canAnnotateMatch(actor: Actor | null | undefined, m: MatchAccess): boolean {
  if (!actor || !actor.isActive || m.isTemplate) return false;
  if (!isOwner(actor, m)) return false;

  if (actor.activeContextId) {
    const isNonCt = NON_CT_CONTEXTS.has(actor.activeContextId);
    if (isNonCt && m.ctId) return false;
    if (!isNonCt && m.ctId !== actor.activeContextId) return false;
  }

  return true;
}

/** Quem pode ler comentários da partida (soberania da anotação: anotador dono e gestor do CT dono). */
export function canReadMatchComments(actor: Actor | null | undefined, m: MatchAccess): boolean {
  if (!actor || !actor.isActive || m.isTemplate) return false;
  return isOwner(actor, m) || isOwnerCtGestor(actor, m);
}

/** Quem pode acompanhar a transmissão ao vivo (concessão explícita por convite ou leitura autorizada). */
export function canWatchMatch(
  actor: Actor | null | undefined,
  m: MatchAccess,
  hasExplicitShareGrant = false,
  allowGuardianLive = false,
  allowParticipantClubGestor = false,
): boolean {
  if (!actor || !actor.isActive || m.isTemplate) return false;
  if (hasExplicitShareGrant) return true;
  if (allowGuardianLive && actor.guardianOfPlayerIds?.some((id) => m.participantPlayerIds.includes(id))) return true;
  return canReadMatch(actor, m, allowParticipantClubGestor ? { allowParticipantClubGestor: true } : undefined);
}
