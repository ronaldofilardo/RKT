import { normalizeSearchText } from '@/lib/validators/postel';

export interface Match {
  id: string;
  matchType?: 'SINGLES' | 'DOUBLES' | string;
  player1: { name: string };
  player2: { name: string };
  player1Partner?: { name: string } | null;
  player2Partner?: { name: string } | null;
  tournamentName?: string;
  round?: string;
  scheduledAt?: string;
  state: 'SCHEDULED' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED';
}

export type LocateFilterStatus = 'ALL' | 'SCHEDULED' | 'IN_PROGRESS' | 'FINISHED';

export function filterMatches(
  matches: Match[],
  searchTerm: string,
  filterStatus: LocateFilterStatus,
  filterTournament: string,
): Match[] {
  const q = normalizeSearchText(searchTerm);
  return matches.filter(match => {
    const player1Name = match.player1?.name || '';
    const player2Name = match.player2?.name || '';
    const player1PartnerName = match.player1Partner?.name || '';
    const player2PartnerName = match.player2Partner?.name || '';
    const tournament = match.tournamentName || '';

    const matchesSearch = !q || [player1Name, player2Name, player1PartnerName, player2PartnerName, tournament].some((s) => normalizeSearchText(s).includes(q));
    const matchesStatus = filterStatus === 'ALL' || match.state === filterStatus;
    const matchesTournament = !filterTournament || tournament === filterTournament;
    return matchesSearch && matchesStatus && matchesTournament;
  });
}

export const getStatusColor = (status: Match['state']) => {
  switch (status) {
    case 'SCHEDULED': return 'bg-telemetry-blue/15 text-telemetry-blue-light';
    case 'IN_PROGRESS': return 'bg-telemetry-volt/15 text-telemetry-volt';
    case 'FINISHED': return 'bg-telemetry-elevated text-telemetry-text-muted';
    default: return 'bg-telemetry-elevated text-telemetry-text-muted';
  }
};

export const getStatusLabel = (status: Match['state']) => {
  switch (status) {
    case 'SCHEDULED': return 'Agendada';
    case 'IN_PROGRESS': return 'Em Andamento';
    case 'FINISHED': return 'Finalizada';
  }
};
