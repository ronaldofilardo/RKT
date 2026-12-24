import type { ClubMatchItem } from './types';
import type { DashboardMatchPayload } from '@/components/dashboard/match-card-types';

function mapPartnerRef(partner?: { id: string; name: string; club?: string | null } | null) {
  return partner ? { id: partner.id, name: partner.name, club: partner.club ?? null } : null;
}

function mapPlayerRef(player: ClubMatchItem['player1'] | undefined, fallbackName: string) {
  return { id: player?.id ?? '', name: player?.name || fallbackName, club: player?.club ?? null };
}

function mapMatchMetaFields(m: ClubMatchItem) {
  return {
    scheduledAt: m.scheduledAt ?? null, scoreState: m.scoreState,
    tournamentName: m.tournamentName ?? null, category: m.category ?? null,
    round: m.round ?? null, bracketType: m.bracketType ?? null,
    temperature: m.temperature ?? null, humidity: m.humidity ?? null,
    visibility: m.visibility ?? 'PRIVATE', details: m.details ?? null,
    clubName: m.clubName ?? null, version: m.version ?? 0,
    createdByUserId: m.createdByUserId,
    createdByUser: m.createdByUser ? { name: m.createdByUser.name } : null,
    isTemplate: m.isTemplate, isPublicTemplate: m.isPublicTemplate,
    sourceMatchId: m.sourceMatchId ?? null,
  };
}

export function clubMatchToDashboardPayload(m: ClubMatchItem): DashboardMatchPayload {
  return {
    id: m.id, state: m.state, format: m.format, matchType: m.matchType,
    courtType: m.courtType ?? null, ctId: m.ctId ?? null,
    player1: mapPlayerRef(m.player1, 'Jogador 1'), player2: mapPlayerRef(m.player2, 'Jogador 2'),
    player1Partner: mapPartnerRef(m.player1Partner), player2Partner: mapPartnerRef(m.player2Partner),
    ...mapMatchMetaFields(m),
  };
}

export interface DeleteMatchActionResult { ok: boolean; error?: string }

export async function executeDeleteMatch(match: ClubMatchItem): Promise<DeleteMatchActionResult> {
  const url = match.isTemplate || match.isPublicTemplate ? `/api/matches/${match.id}/template` : `/api/matches/${match.id}`;
  try {
    const res = await fetch(url, { method: 'DELETE', credentials: 'same-origin' });
    if (res.ok) return { ok: true };
    const body = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
    return { ok: false, error: body.message || body.error || 'Não foi possível excluir a partida.' };
  } catch {
    return { ok: false, error: 'Erro de conexão ao excluir a partida.' };
  }
}

export async function requestDeleteMatch(match: ClubMatchItem): Promise<boolean> {
  return (await executeDeleteMatch(match)).ok;
}

async function postAnnotateTarget(targetId: string): Promise<Response> {
  return fetch(`/api/matches/pool/${targetId}/annotate`, { method: 'POST', credentials: 'same-origin' });
}

export async function requestAnnotateMatch(
  match: ClubMatchItem,
  onNavigate: (path: string) => void,
  onError?: (msg: string) => void,
  currentUserId?: string,
) {
  if (currentUserId && !match.isTemplate && !match.isPublicTemplate && match.createdByUserId === currentUserId) {
    onNavigate(`/match/${match.id}/scoring`);
    return;
  }
  const targetId = match.sourceMatchId ?? match.id;
  try {
    let res = await postAnnotateTarget(targetId);
    if (res.status === 404 && match.sourceMatchId && match.id !== targetId) res = await postAnnotateTarget(match.id);
    if (res.ok) {
      const matchId = ((await res.json()) as { matchId?: string }).matchId;
      if (matchId) onNavigate(`/match/${matchId}/scoring`);
      return;
    }
    if (res.status === 409) {
      const matchId = ((await res.json()) as { details?: { matchId?: string } | null })?.details?.matchId;
      if (matchId) onNavigate(`/match/${matchId}/scoring`);
      return;
    }
    const json = await res.json().catch(() => ({}));
    onError?.((json as { message?: string })?.message || 'Não foi possível iniciar anotação.');
  } catch {
    onError?.('Erro ao iniciar anotação.');
  }
}
