'use client';

import React, { useState } from 'react';
import type { FinancialUserItem } from './financeiro-types';
import { markSubscriptionReajusteNotified } from './financeiro.api';

interface FinanceiroReajusteBadgeProps {
  user: FinancialUserItem;
  onNotified?: (subscriptionId: string, notifiedAt: string) => void;
}

export function FinanceiroReajusteBadge({ user, onNotified }: FinanceiroReajusteBadgeProps) {
  const [saving, setSaving] = useState(false);

  if (!user.nextAdjustmentAt || user.adjustmentUrgency === 'NONE') {
    return <span className="text-xs text-telemetry-text-muted">—</span>;
  }

  const dateText = new Date(user.nextAdjustmentAt).toLocaleDateString('pt-BR');

  const handleMarkNotified = async () => {
    if (!user.subscriptionId || saving) return;
    setSaving(true);
    try {
      const notifiedAt = await markSubscriptionReajusteNotified(user.subscriptionId);
      if (notifiedAt) onNotified?.(user.subscriptionId, notifiedAt);
    } finally {
      setSaving(false);
    }
  };

  if (user.adjustmentUrgency === 'NOTIFIED') {
    return (
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-telemetry-text-primary">{dateText}</span>
        <span className="text-xs font-semibold text-telemetry-volt">Avisado ✓</span>
      </div>
    );
  }

  const badgeClass =
    user.adjustmentUrgency === 'URGENT_30D'
      ? 'bg-telemetry-alert/20 text-telemetry-alert-light border-telemetry-alert/30'
      : user.adjustmentUrgency === 'SOON_45D'
      ? 'bg-telemetry-blue/20 text-telemetry-blue-light border-telemetry-blue/30'
      : 'bg-telemetry-elevated text-telemetry-text-muted border-telemetry-border/20';

  return (
    <div className="flex flex-col gap-1 items-start">
      <span className="text-xs text-telemetry-text-primary">{dateText}</span>
      <span className={`px-1.5 py-0.5 rounded text-xs font-semibold border ${badgeClass}`}>
        {user.daysUntilAdjustment}d (IPCA)
      </span>
      {user.subscriptionId && user.adjustmentUrgency !== 'SCHEDULED' && (
        <button
          type="button"
          disabled={saving}
          onClick={handleMarkNotified}
          className="text-xs text-telemetry-blue-light hover:underline cursor-pointer"
        >
          {saving ? 'Salvando...' : 'Marcar avisado'}
        </button>
      )}
    </div>
  );
}
