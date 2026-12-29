import { resolveAthleteOrigin, type AthleteOriginKind } from '@/core/athlete/athlete-origin';

export interface UserWithMemberships {
  name?: string | null;
  role?: string | null;
  memberships?: Array<{ kind: string; ct?: { name: string } | null }> | null;
  athleteProfile?: { id: string } | null;
}

export interface PlayerWithLinks {
  id?: string;
  name?: string;
  club?: string | null;
  clubRef?: { name?: string | null } | null;
  playerCts?: Array<{ status?: string | null; ct?: { name?: string | null } | null }> | null;
  userId?: string | null;
  identityStatus?: string | null;
  birthDate?: Date | string | null;
  coachAthleteLinks?: Array<{ coach: { name: string } }> | null;
}

export function resolveCreatorRoleLabel(user?: UserWithMemberships | null): string {
  if (!user) return 'Externo';
  const gestorMem = user.memberships?.find((m) => m.kind === 'GESTOR');
  if (gestorMem) {
    return gestorMem.ct?.name ? `Gestor (${gestorMem.ct.name})` : 'Gestor';
  }
  const coachMem = user.memberships?.find((m) => m.kind === 'TREINADOR');
  if (coachMem) {
    return coachMem.ct?.name ? `Treinador (${coachMem.ct.name})` : 'Treinador Pessoal';
  }
  if (user.athleteProfile) return 'Atleta';
  return 'Espectador';
}

export function formatCreatorWithRole(
  name?: string | null,
  user?: UserWithMemberships | null,
): { name: string; roleLabel: string; fullLabel: string } {
  const displayName = name || user?.name || 'Criador externo';
  const roleLabel = resolveCreatorRoleLabel(user);
  return {
    name: displayName,
    roleLabel,
    fullLabel: `${displayName} (${roleLabel})`,
  };
}

export function resolvePlayerAffiliation(
  player: PlayerWithLinks,
  isOwnClub: boolean,
): { isOwn: boolean; isAvulso?: boolean; originKind: AthleteOriginKind; label: string } {
  const origin = resolveAthleteOrigin(player, isOwnClub);
  return {
    isOwn: origin.kind === 'OWN_CLUB',
    isAvulso: origin.kind === 'AVULSO',
    originKind: origin.kind,
    label: origin.label,
  };
}

