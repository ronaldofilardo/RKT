/**
 * D2=A: condição para listar em "Minhas Partidas" as partidas reais diretas
 * (sourceMatchId = null) ou oficiais de clube (isOfficialClubAnnotation = true)
 * disputadas pelo atleta autenticado, preservando o isolamento multi-anotador (A0.18).
 */
export function buildAthleteParticipantCondition(
  athletePlayerId?: string | null,
): Record<string, unknown> | null {
  if (!athletePlayerId) return null;
  return {
    isPublicTemplate: false,
    isTemplate: false,
    AND: [
      { OR: [{ sourceMatchId: null }, { isOfficialClubAnnotation: true }] },
      {
        OR: [
          { player1Id: athletePlayerId },
          { player2Id: athletePlayerId },
          { player1PartnerId: athletePlayerId },
          { player2PartnerId: athletePlayerId },
        ],
      },
    ],
  };
}
