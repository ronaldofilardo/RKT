import type { AdminClub } from '@/services/adminClient';

export type ClubStatusFilter = 'ALL' | 'STATUS_ACTIVE' | 'STATUS_SUSPENDED' | 'TRIAL';
export type ClubBillingFilter = 'ACTIVE' | 'EXPIRING' | 'PAST_DUE' | 'EXPIRED' | 'TRIAL';
export type ActiveClubFilter = ClubStatusFilter | ClubBillingFilter;

export const CLUB_STATUS_FILTERS: Array<{ key: ClubStatusFilter; label: string }> = [
  { key: 'ALL', label: 'Todos' },
  { key: 'STATUS_ACTIVE', label: 'Ativos' },
  { key: 'STATUS_SUSPENDED', label: 'Bloqueados' },
  { key: 'TRIAL', label: 'Em Trial' },
];

/** Aplica filtro operacional ou financeiro na listagem de clubes do Admin. */
export function applyClubFilter(clubs: AdminClub[], filter: ActiveClubFilter): AdminClub[] {
  switch (filter) {
    case 'ALL':              return clubs;
    case 'STATUS_ACTIVE':    return clubs.filter((c) => c.status === 'ACTIVE');
    case 'STATUS_SUSPENDED': return clubs.filter((c) => c.status === 'SUSPENDED');
    case 'ACTIVE':           return clubs.filter((c) => c.billingState?.status === 'ACTIVE' || c.billingState?.status === 'EXEMPT');
    case 'TRIAL':            return clubs.filter((c) => c.billingState?.status === 'FREE_TRIAL' || c.billingState?.status === 'LAST_FREE');
    case 'EXPIRING': {
      return clubs.filter((c) => {
        const s = c.billingState?.status;
        const dr = c.billingState?.daysRemaining;
        return (s === 'FREE_TRIAL' || s === 'LAST_FREE') && dr != null && dr <= 7;
      });
    }
    case 'PAST_DUE':         return clubs.filter((c) => c.billingState?.status === 'PAST_DUE');
    case 'EXPIRED':          return clubs.filter((c) => c.billingState?.status === 'EXPIRED');
    default:                 return clubs;
  }
}
