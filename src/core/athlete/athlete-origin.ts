import { isAvulsoAthlete } from './athlete-kind';

export type AthleteOriginKind =
  | 'OWN_CLUB'
  | 'ACADEMY'
  | 'CLUB'
  | 'COACH'
  | 'INDEPENDENT'
  | 'AVULSO';

export interface AthleteOriginInput {
  club?: string | null;
  clubRef?: { name?: string | null } | null;
  playerCts?: Array<{ status?: string | null; ct?: { name?: string | null } | null }> | null;
  coachAthleteLinks?: Array<{ coach?: { name?: string | null } | null }> | null;
  userId?: string | null;
  identityStatus?: string | null;
  birthDate?: Date | string | null;
}

export interface AthleteOriginInfo {
  kind: AthleteOriginKind;
  label: string;
}

/**
 * Resolve o nome da academia/clube real do atleta priorizando:
 * 1) Academia/CT ativo no sistema (`playerCts[].ct.name`)
 * 2) Clube cadastrado (`clubRef.name`)
 * 3) Texto de clube informado (`club`)
 */
export function resolveAthleteClubOrAcademyName(player?: AthleteOriginInput | null): string | null {
  if (!player) return null;
  const activeCt = player.playerCts?.find(
    (pct) => (!pct.status || pct.status === 'ACTIVE') && pct.ct?.name?.trim(),
  );
  if (activeCt?.ct?.name?.trim()) return activeCt.ct.name.trim();
  if (player.clubRef?.name?.trim()) return player.clubRef.name.trim();
  if (player.club?.trim()) return player.club.trim();
  return null;
}

/**
 * Resolve a origem canônica do atleta para exibição em badges/etiquetas:
 * - Atleta Avulso (sem conta) -> AVULSO ("Atleta avulso")
 * - Vinculado a Academia/CT ativo -> ACADEMY (nome da academia)
 * - Vinculado a Clube -> CLUB (nome do clube)
 * - Vinculado a Treinador Particular -> COACH ("Treinador: <nome>")
 * - Usuário do sistema sem vínculo -> INDEPENDENT ("Independente")
 */
export function resolveAthleteOrigin(
  player?: AthleteOriginInput | null,
  isOwnClub = false,
): AthleteOriginInfo {
  if (isOwnClub) return { kind: 'OWN_CLUB', label: 'Meu clube' };
  if (player && isAvulsoAthlete(player)) return { kind: 'AVULSO', label: 'Atleta avulso' };

  const activeCt = player?.playerCts?.find(
    (pct) => (!pct.status || pct.status === 'ACTIVE') && pct.ct?.name?.trim(),
  );
  if (activeCt?.ct?.name?.trim()) return { kind: 'ACADEMY', label: activeCt.ct.name.trim() };

  const clubName = player?.clubRef?.name?.trim() || player?.club?.trim();
  if (clubName) return { kind: 'CLUB', label: clubName };

  const coachName = player?.coachAthleteLinks?.[0]?.coach?.name?.trim();
  if (coachName) return { kind: 'COACH', label: `Treinador: ${coachName}` };

  return { kind: 'INDEPENDENT', label: 'Independente' };
}
