'use client';

import type { AdminClub } from '@/services/adminClient';
import { AdminClubBillingBadge } from './admin-club-billing-badge';

interface AdminClubRowProps {
  club: AdminClub;
  toggling: boolean;
  onToggleBillingExempt: (club: AdminClub) => void;
}

function getClubStatusBadge(status?: string): { label: string; className: string } {
  if (status === 'ACTIVE') return { label: 'Ativo', className: 'bg-telemetry-volt/20 text-telemetry-volt' };
  if (status === 'SUSPENDED') return { label: 'Bloqueado', className: 'bg-telemetry-error/20 text-telemetry-error' };
  return { label: status || 'Indefinido', className: 'bg-telemetry-elevated text-telemetry-text-muted' };
}

/** Linha da tabela de clubes e academias no painel Admin. */
export function AdminClubRow({ club, toggling, onToggleBillingExempt }: AdminClubRowProps) {
  const statusBadge = getClubStatusBadge(club.status);
  const isExempt = Boolean(club.billingExempt);

  return (
    <tr className="hover:bg-telemetry-elevated/30">
      <td className="px-4 sm:px-6 py-3 font-medium text-telemetry-text-primary">{club.name}</td>
      <td className="px-4 sm:px-6 py-3 text-telemetry-text-muted tabular-nums text-xs">{club.cnpj || '-'}</td>
      <td className="px-4 sm:px-6 py-3 text-telemetry-text-muted">{club.legalName || '-'}</td>
      <td className="px-4 sm:px-6 py-3 text-telemetry-text-muted">{club.email || club.phone || '-'}</td>
      <td className="px-4 sm:px-6 py-3">
        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${statusBadge.className}`}>{statusBadge.label}</span>
      </td>
      <td className="px-4 sm:px-6 py-3">
        <AdminClubBillingBadge billingState={club.billingState} />
      </td>
      <td className="px-4 sm:px-6 py-3">
        <span
          className={`px-2 py-0.5 rounded text-xs font-semibold ${
            isExempt ? 'bg-telemetry-volt/20 text-telemetry-volt' : 'bg-telemetry-elevated text-telemetry-text-muted'
          }`}
        >
          {isExempt ? 'Isento' : 'Cobrança ativa'}
        </span>
      </td>
      <td className="px-4 sm:px-6 py-3 text-right whitespace-nowrap">
        <button
          type="button"
          disabled={toggling}
          onClick={() => onToggleBillingExempt(club)}
          className={`px-3 py-1 rounded text-xs font-semibold border transition-colors disabled:opacity-50 ${
            isExempt
              ? 'border-telemetry-amber/40 text-telemetry-amber hover:bg-telemetry-amber/10'
              : 'border-telemetry-volt/40 text-telemetry-volt hover:bg-telemetry-volt/10'
          }`}
        >
          {toggling ? 'Salvando...' : isExempt ? 'Reativar' : 'Isentar'}
        </button>
      </td>
    </tr>
  );
}
