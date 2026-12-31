import type { Actor } from './types';
import { activeCtIds } from './scope';
import { isMinor } from './age';

export type PoolScope = { kind: 'CT' | 'ANY'; ctIds: string[] };
export type PoolOriginType = 'CLUB' | 'COACH' | 'INDEPENDENT' | 'MINOR_PROTECTED';

export function actorCtIds(actor: Actor): string[] {
  const gestor = activeCtIds(actor, 'GESTOR');
  const treinador = activeCtIds(actor, 'TREINADOR');
  const atleta = actor.athleteCtIds ?? [];
  return [...new Set([...gestor, ...treinador, ...atleta])];
}

export function resolvePoolScope(actor: Actor | null, myClub: boolean): PoolScope {
  const cts = actor ? actorCtIds(actor) : [];
  if (myClub && cts.length > 0) return { kind: 'CT', ctIds: cts };
  return { kind: 'ANY', ctIds: [] };
}

export interface PoolPlayerRow {
  id: string;
  name: string;
  birthDate?: Date | null;
  athleteCode?: string | null;
  club?: string | null;
  nickname?: string | null;
  poolVisible?: boolean | null;
  playerCts?: { ct: { name: string } }[];
  coachAthleteLinks?: { coach: { name: string } }[];
}

export interface PoolPlayerView {
  id: string;
  name: string;
  athleteCode?: string | null;
  club?: string | null;
  nickname?: string | null;
  minor: boolean;
  originType: PoolOriginType;
  originLabel: string;
}

export function visiblePoolNickname(row: PoolPlayerRow, minor: boolean): string | null {
  if (minor || !row.poolVisible) return null;
  return row.nickname ?? null;
}

export function maskNameForMinor(name: string): string {
  const first = name.trim().slice(0, 1);
  return first ? `${first}***` : '***';
}

export function buildAdultPoolDefaults(birthDate: Date | string | null | undefined, now: Date = new Date()) {
  if (!birthDate || isMinor(birthDate, now)) return {};
  return { poolVisible: true, poolVisibleSince: now };
}

function formatMinorPoolName(row: PoolPlayerRow): string {
  const nick = row.nickname?.trim();
  if (nick) return `@${nick}`;
  const code = row.athleteCode?.trim();
  if (code) return `Atleta #${code}`;
  return `Atleta #${row.id.slice(-6).toUpperCase()}`;
}

function resolveAdultOrigin(row: PoolPlayerRow): { club: string | null; originType: PoolOriginType; originLabel: string } {
  const clubName = row.playerCts?.[0]?.ct?.name?.trim() || row.club?.trim() || null;
  if (clubName) return { club: clubName, originType: 'CLUB', originLabel: `Clube · ${clubName}` };
  const coachName = row.coachAthleteLinks?.[0]?.coach?.name?.trim() || null;
  if (coachName) return { club: null, originType: 'COACH', originLabel: `Treinador · ${coachName}` };
  return { club: null, originType: 'INDEPENDENT', originLabel: 'Independente' };
}

export function toPoolPlayerView(row: PoolPlayerRow, now: Date): PoolPlayerView {
  const minor = isMinor(row.birthDate ?? null, now);
  if (minor) {
    return {
      id: row.id,
      name: formatMinorPoolName(row),
      athleteCode: row.athleteCode ?? null,
      club: null,
      nickname: null,
      minor: true,
      originType: 'MINOR_PROTECTED',
      originLabel: 'Atleta menor (Pool)',
    };
  }
  const origin = resolveAdultOrigin(row);
  return {
    id: row.id,
    name: row.name,
    athleteCode: row.athleteCode ?? null,
    club: origin.club,
    nickname: visiblePoolNickname(row, false),
    minor: false,
    originType: origin.originType,
    originLabel: origin.originLabel,
  };
}
