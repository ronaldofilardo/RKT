'use client';

import type { BillingAccountState } from '@/types/billing';
import { formatBillingDate } from './club-invoices-table';

export function ClubBillingStatusBanner({
  billingState,
  pastDueSince,
}: {
  billingState: BillingAccountState;
  pastDueSince?: string | null;
}) {
  if (billingState.status === 'ACTIVE') return null;

  if (billingState.status === 'EXEMPT') {
    return (
      <div className="rounded-lg border border-telemetry-volt/40 bg-telemetry-volt/10 p-4 text-sm text-telemetry-volt">
        <strong>Isenção ativa.</strong> {billingState.message}
      </div>
    );
  }
  if (billingState.status === 'PAST_DUE') {
    const sinceText = pastDueSince ? ` (desde ${formatBillingDate(pastDueSince)})` : '';
    return (
      <div className="rounded-lg border border-telemetry-orange/40 bg-telemetry-orange/10 p-4 text-sm text-telemetry-orange">
        <strong>Pagamento em atraso{sinceText}.</strong> {billingState.message}
      </div>
    );
  }
  if (billingState.status === 'EXPIRED') {
    return (
      <div className="rounded-lg border border-telemetry-error/40 bg-telemetry-error/10 p-4 text-sm text-telemetry-error">
        <strong>Acesso expirado.</strong> {billingState.message} Entre em contato para regularizar.
      </div>
    );
  }
  if (billingState.status === 'FREE_TRIAL' || billingState.status === 'LAST_FREE') {
    return (
      <div className="rounded-lg border border-telemetry-blue/40 bg-telemetry-blue/10 p-4 text-sm text-telemetry-blue-light">
        <strong>Período de teste.</strong> {billingState.message}
      </div>
    );
  }
  return null;
}
