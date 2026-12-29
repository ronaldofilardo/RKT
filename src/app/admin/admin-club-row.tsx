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

/** Linha da tabela de clubes e academias no painel Admin (isenções geridas exclusivamente no /suporte). */
export function AdminClubRow({ club }: AdminClubRowProps) {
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
        <span className="text-xs text-telemetry-text-muted">Gerido no /suporte</span>
      </td>
    </tr>
  );
}
