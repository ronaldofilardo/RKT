'use client';

import type { AdminClub } from '@/services/adminClient';
import type { ClubBillingFilter } from './admin-clubs-table';

interface SummaryCard {
  filter: ClubBillingFilter;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
}

const CARDS: SummaryCard[] = [
  { filter: 'EXPIRED',  label: 'Expirados',         color: 'text-telemetry-error',        bgColor: 'bg-telemetry-error/10',  borderColor: 'border-telemetry-error/30',  icon: 'bg-telemetry-error' },
  { filter: 'PAST_DUE', label: 'Inadimplentes',     color: 'text-telemetry-orange-light', bgColor: 'bg-telemetry-orange/10', borderColor: 'border-telemetry-orange/30', icon: 'bg-telemetry-orange' },
  { filter: 'EXPIRING', label: 'Expirando (≤7d)',   color: 'text-telemetry-alert',        bgColor: 'bg-telemetry-alert/10',  borderColor: 'border-telemetry-alert/30',  icon: 'bg-telemetry-alert' },
  { filter: 'ACTIVE',   label: 'Ativos',            color: 'text-telemetry-volt',         bgColor: 'bg-telemetry-volt/10',   borderColor: 'border-telemetry-volt/30',   icon: 'bg-telemetry-volt' },
];

function countByFilter(clubs: AdminClub[], filter: ClubBillingFilter): number {
  return clubs.filter((c) => {
    const s = c.billingState?.status;
    const dr = c.billingState?.daysRemaining;
    switch (filter) {
      case 'EXPIRED':  return s === 'EXPIRED';
      case 'PAST_DUE': return s === 'PAST_DUE';
      case 'EXPIRING': return (s === 'FREE_TRIAL' || s === 'LAST_FREE') && dr != null && dr <= 7;
      case 'ACTIVE':   return s === 'ACTIVE' || s === 'EXEMPT';
      default:         return false;
    }
  }).length;
}

interface AdminClubsSummaryProps {
  clubs: AdminClub[];
  activeFilter: ClubBillingFilter | 'ALL' | 'STATUS_ACTIVE' | 'STATUS_SUSPENDED';
  onFilterChange: (filter: ClubBillingFilter) => void;
}

/** Cards de resumo financeiro acima da tabela de clubes — clicáveis para aplicar filtro. */
export function AdminClubsSummary({ clubs, activeFilter, onFilterChange }: AdminClubsSummaryProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
      {CARDS.map((card) => {
        const count = countByFilter(clubs, card.filter);
        const isActive = activeFilter === card.filter;
        return (
          <button
            key={card.filter}
            type="button"
            onClick={() => onFilterChange(card.filter)}
            className={`flex flex-col gap-1 rounded-lg border p-3 text-left transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue
              ${card.bgColor} ${card.borderColor}
              ${isActive ? 'ring-2 ring-offset-1 ring-offset-telemetry-base ring-telemetry-blue' : 'hover:opacity-80'}
            `}
          >
            <span className="flex items-center gap-1.5 text-xs font-medium text-telemetry-text-muted">
              <span aria-hidden="true" className={`inline-block w-2 h-2 rounded-full ${card.icon}`} />
              {card.label}
            </span>
            <span className={`text-2xl font-bold tabular-nums ${card.color}`}>{count}</span>
          </button>
        );
      })}
    </div>
  );
}
