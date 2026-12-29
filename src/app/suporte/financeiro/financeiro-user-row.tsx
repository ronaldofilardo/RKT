'use client';

import React from 'react';
import type { FinancialUserItem } from './financeiro-types';
import { FinanceiroReajusteBadge } from './financeiro-reajuste-badge';
import {
  formatFinancialFee,
  formatFinancialQuota,
  getFinancialProfileBadgeClass,
  getFinancialStatusBadge,
} from './financeiro-user-formatters';

interface FinanceiroUserRowProps {
  user: FinancialUserItem;
  onReajusteNotified?: (subscriptionId: string, notifiedAt: string) => void;
  onManageExemption?: (user: FinancialUserItem) => void;
}

export function FinanceiroUserRow({ user, onReajusteNotified, onManageExemption }: FinanceiroUserRowProps) {
  const quotaText = formatFinancialQuota(user);
  const feeText = formatFinancialFee(user);
  const dueDateText = user.dueDate ? new Date(user.dueDate).toLocaleDateString('pt-BR') : '—';
  const profileLabels = user.profiles?.length ? user.profiles : [user.role];
  const isStaff = user.role === 'ADMIN' || profileLabels.some((p) => p === 'ADMIN' || p === 'Suporte');

  return (
    <tr className="border-b border-telemetry-border/10 hover:bg-telemetry-elevated/40 transition-colors">
      <td className="p-3">
        <div className="flex flex-col">
          <span className="font-semibold text-sm text-telemetry-text-primary">{user.name}</span>
          <span className="text-xs text-telemetry-text-muted">{user.email}</span>
          {user.clubName && <span className="text-[10px] text-telemetry-blue-light">{user.clubName}</span>}
        </div>
      </td>
      <td className="p-3">
        <div className="flex flex-wrap gap-1">
          {profileLabels.map((profile) => (
            <span
              key={profile}
              className={`px-2 py-0.5 text-[10px] font-medium rounded border whitespace-nowrap ${getFinancialProfileBadgeClass(profile)}`}
            >
              {profile}
            </span>
          ))}
        </div>
      </td>
      <td className="p-3">
        <div className="flex flex-col gap-1 items-start">
          {getFinancialStatusBadge(user.status)}
          <span className="text-[11px] text-telemetry-text-muted">{quotaText}</span>
          {user.feeDiscountSummary && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-telemetry-blue/15 text-telemetry-blue-light border border-telemetry-blue/30">
              {user.feeDiscountSummary}
            </span>
          )}
        </div>
      </td>
      <td className="p-3">
        <div className="flex flex-col">
          <span className="text-xs font-medium text-telemetry-text-primary">{user.planName}</span>
          {user.cycle && (
            <span className="text-[10px] text-telemetry-text-muted">
              Ciclo: {user.cycle === 'MONTHLY' ? 'Mensal' : 'Anual'}
            </span>
          )}
        </div>
      </td>
      <td className="p-3">
        <span className="text-xs text-telemetry-text-primary font-mono">{user.billingType ?? '—'}</span>
      </td>
      <td className="p-3">
        <span className="text-xs font-semibold text-telemetry-text-primary">{feeText}</span>
      </td>
      <td className="p-3">
        <span className="text-xs text-telemetry-text-muted">{dueDateText}</span>
      </td>
      <td className="p-3">
        <div className="flex items-center justify-between gap-2">
          <FinanceiroReajusteBadge user={user} onNotified={onReajusteNotified} />
          {user.isClubOnlyMember ? (
            <span className="text-[11px] font-medium text-telemetry-text-muted whitespace-nowrap">Via Academia</span>
          ) : (
            onManageExemption && !isStaff && (
              <button
                type="button"
                onClick={() => onManageExemption(user)}
                className="text-xs font-semibold text-telemetry-blue hover:underline whitespace-nowrap"
              >
                Isenção
              </button>
            )
          )}
        </div>
      </td>
    </tr>
  );
}
