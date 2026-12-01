export interface MatchPlayersForNotification {
  player1?: { name: string } | null;
  player2?: { name: string } | null;
  player1Partner?: { name: string } | null;
  player2Partner?: { name: string } | null;
}

export function buildPartnerNameFields(match?: MatchPlayersForNotification | null): {
  player1PartnerName?: string;
  player2PartnerName?: string;
} {
  return {
    ...(match?.player1Partner?.name ? { player1PartnerName: match.player1Partner.name } : {}),
    ...(match?.player2Partner?.name ? { player2PartnerName: match.player2Partner.name } : {}),
  };
}

export function enrichNotificationWithMatchPlayers<T extends { payload: unknown }>(
  notif: T,
  match?: MatchPlayersForNotification | null,
): T {
  if (!match) return notif;
  const payload = (notif.payload ?? {}) as Record<string, unknown>;
  const p1Partner = typeof payload.player1PartnerName === 'string'
    ? payload.player1PartnerName
    : match.player1Partner?.name;
  const p2Partner = typeof payload.player2PartnerName === 'string'
    ? payload.player2PartnerName
    : match.player2Partner?.name;

  if (!p1Partner && !p2Partner) return notif;

  return {
    ...notif,
    payload: {
      ...payload,
      ...(p1Partner ? { player1PartnerName: p1Partner } : {}),
      ...(p2Partner ? { player2PartnerName: p2Partner } : {}),
    },
  };
}
