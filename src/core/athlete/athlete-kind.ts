/**
 * Taxonomia canônica de atletas no RKT (STE-DEV R-01 / R-05 — domínio puro):
 * - ATLETA_CLUBE: possui vínculo ativo com Academia (PlayerCT ACTIVE).
 * - ATLETA_INDEPENDENTE: possui conta de usuário (CONFIRMED / userId != null) sem Academia ativa.
 * - ATLETA_AVULSO: registro provisório sem conta (PROVISIONAL, userId == null, sem birthDate),
 *   cadastrado rapidamente na partida apenas com o nome.
 */
export type AthleteKind = 'ATLETA_CLUBE' | 'ATLETA_INDEPENDENTE' | 'ATLETA_AVULSO';

export interface AthleteKindRef {
  userId?: string | null;
  identityStatus?: string | null;
  birthDate?: Date | string | null;
  club?: string | null;
  playerCts?: ReadonlyArray<{ status?: string | null }> | null;
}

export function isAvulsoAthlete(
  player: Pick<AthleteKindRef, 'userId' | 'identityStatus' | 'birthDate'>,
): boolean {
  return !player.userId && player.identityStatus === 'PROVISIONAL' && !player.birthDate;
}

export function hasActiveClubLink(player: Pick<AthleteKindRef, 'club' | 'playerCts'>): boolean {
  const hasCt = Boolean(player.playerCts?.some((pc) => !pc.status || pc.status === 'ACTIVE'));
  return hasCt || Boolean(player.club);
}

export function isIndependentAthlete(player: AthleteKindRef): boolean {
  if (isAvulsoAthlete(player) || hasActiveClubLink(player)) return false;
  return Boolean(player.userId) || player.identityStatus === 'CONFIRMED';
}

export function classifyAthleteKind(player: AthleteKindRef): AthleteKind {
  if (isAvulsoAthlete(player)) return 'ATLETA_AVULSO';
  if (hasActiveClubLink(player)) return 'ATLETA_CLUBE';
  return 'ATLETA_INDEPENDENTE';
}

const LABELS: Record<AthleteKind, string> = {
  ATLETA_CLUBE: 'Vinculado',
  ATLETA_INDEPENDENTE: 'Atleta independente',
  ATLETA_AVULSO: 'Atleta avulso',
};

export function formatAthleteKindLabel(kind: AthleteKind): string {
  return LABELS[kind];
}
