'use client';

import type { AdminClubBillingState } from '@/services/adminClient.types';

interface AdminClubBillingBadgeProps {
  billingState?: AdminClubBillingState;
}

/** Badge de situação financeira de um clube/academia no painel Admin. */
export function AdminClubBillingBadge({ billingState }: AdminClubBillingBadgeProps) {
  if (!billingState) {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-telemetry-elevated text-telemetry-text-muted">
        —
      </span>
    );
  }

  const { status, daysRemaining, daysOverdue, planTier, cycle } = billingState;

  const cycleLabel = cycle === 'YEARLY' ? 'Anual' : cycle === 'MONTHLY' ? 'Mensal' : null;
  const planLabel = planTier ? `${planTier}${cycleLabel ? ` · ${cycleLabel}` : ''}` : null;

  if (status === 'EXEMPT') {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-telemetry-elevated text-telemetry-text-muted">
        Isento
      </span>
    );
  }

  if (status === 'ACTIVE') {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-telemetry-volt/20 text-telemetry-volt">
        {planLabel ?? 'Ativo'}
      </span>
    );
  }

  if (status === 'FREE_TRIAL') {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-telemetry-blue/20 text-telemetry-blue-light">
        Trial · {daysRemaining}d restantes
      </span>
    );
  }

  if (status === 'LAST_FREE') {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-telemetry-alert/20 text-telemetry-alert">
        Último dia de trial!
      </span>
    );
  }

  if (status === 'PAST_DUE') {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-telemetry-orange/20 text-telemetry-orange-light">
        Inadimplente{daysOverdue != null ? ` · ${daysOverdue}d` : ''}
      </span>
    );
  }

  if (status === 'EXPIRED') {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-telemetry-error/20 text-telemetry-error">
        Expirado
      </span>
    );
  }

  return (
    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-telemetry-elevated text-telemetry-text-muted">
      {status}
    </span>
  );
}
