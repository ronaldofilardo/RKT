'use client';

import React from 'react';
import type { FinancialUserItem } from './financeiro-types';

const CLOSED_STATUSES = new Set(['CLOSED', 'CANCELED', 'INACTIVE']);

const STATUS_BADGE_MAP: Record<string, { label: string; className: string }> = {
  ACTIVE: { label: 'ATIVO', className: 'bg-telemetry-volt/20 text-telemetry-volt border-telemetry-volt/30' },
  FREE_TRIAL: { label: 'DEGUSTAÇÃO', className: 'bg-telemetry-blue/20 text-telemetry-blue-light border-telemetry-blue/30' },
  TRIAL: { label: 'AGUARDANDO PAGTO', className: 'bg-telemetry-blue/20 text-telemetry-blue-light border-telemetry-blue/30' },
  LAST_FREE: { label: 'ÚLTIMA LIVRE', className: 'bg-telemetry-alert/20 text-telemetry-alert-light border-telemetry-alert/30' },
  EXPIRED: { label: 'ACESSO RESTRITO', className: 'bg-telemetry-error/20 text-telemetry-error border-telemetry-error/30' },
  PAST_DUE: { label: 'EM ATRASO', className: 'bg-telemetry-orange/20 text-telemetry-orange-light border-telemetry-orange/30' },
  EXEMPT: { label: 'ISENTO', className: 'bg-telemetry-purple/20 text-telemetry-purple border-telemetry-purple/30' },
  EXEMPTION_EXPIRED: { label: 'ISENÇÃO VENCIDA', className: 'bg-telemetry-error/20 text-telemetry-error border-telemetry-error/35' },
  BASIC_GUARDIAN: { label: 'CONTA BÁSICA', className: 'bg-telemetry-elevated text-telemetry-text-secondary border-telemetry-border/40' },
  CLOSED: { label: 'ENCERRADA', className: 'bg-telemetry-elevated text-telemetry-text-muted border-telemetry-border/30' },
  CANCELED: { label: 'CANCELADA', className: 'bg-telemetry-elevated text-telemetry-text-muted border-telemetry-border/30' },
  INACTIVE: { label: 'INATIVA', className: 'bg-telemetry-elevated text-telemetry-text-muted border-telemetry-border/30' },
};

export function getFinancialProfileBadgeClass(profile: string): string {
  if (profile === 'Admin') return 'bg-telemetry-alert/20 text-telemetry-alert border-telemetry-alert/30';
  if (profile === 'Suporte') return 'bg-telemetry-blue/20 text-telemetry-blue-light border-telemetry-blue/30';
  if (profile === 'Gestor') return 'bg-telemetry-orange/20 text-telemetry-orange-light border-telemetry-orange/30';
  if (profile.startsWith('Treinador')) return 'bg-telemetry-volt/15 text-telemetry-volt border-telemetry-volt/30';
  if (profile.startsWith('Atleta')) return 'bg-telemetry-blue/15 text-telemetry-blue-light border-telemetry-blue/25';
  if (profile === 'Responsável') return 'bg-telemetry-purple/20 text-telemetry-purple border-telemetry-purple/30';
  return 'bg-telemetry-elevated text-telemetry-text-muted border-telemetry-border/20';
}

export function getFinancialStatusBadge(status: string) {
  const cfg = STATUS_BADGE_MAP[status] ?? {
    label: status,
    className: 'bg-telemetry-elevated text-telemetry-text-muted border-telemetry-border/20',
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

export function formatFinancialFee(user: FinancialUserItem): string {
  if (user.monthlyFee > 0) {
    return `R$ ${user.monthlyFee.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês`;
  }
  if (user.status === 'EXEMPT') return 'Isento';
  if (user.status === 'BASIC_GUARDIAN') return 'Gratuita (ECA)';
  if (CLOSED_STATUSES.has(user.status)) return '—';
  if (user.planName === 'Via clube') return 'Via clube';
  if (user.status === 'ACTIVE') return '—';
  return 'Gratuito';
}

export function formatFinancialQuota(user: FinancialUserItem): string {
  if (CLOSED_STATUSES.has(user.status)) return 'Acesso encerrado';
  if (user.status === 'BASIC_GUARDIAN') return 'Supervisão ECA · sem anotação';
  if (user.status === 'EXEMPT') return user.exemptionSummary || 'Ilimitado';
  if (user.status === 'EXEMPTION_EXPIRED') return 'Isenção vencida · requer ação';
  if (user.matchesLimit != null) return `${user.matchesUsed}/${user.matchesLimit} partidas`;
  if (user.daysRemaining != null) return `${user.daysRemaining} dias restantes`;
  return 'Ilimitado';
}
