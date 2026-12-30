'use client';

import type { EffectiveExemptionStatus } from '@/core/billing/exemption-history.logic';
import { EXEMPTION_REASON_LABELS, type ExemptionReasonCode } from '@/core/billing/exemption-policy.types';

const STATUS_STYLE: Record<EffectiveExemptionStatus, { label: string; className: string }> = {
  ACTIVE: { label: 'Ativa', className: 'bg-telemetry-volt/15 text-telemetry-volt border-telemetry-volt/35' },
  ENDING_CYCLE: { label: 'Encerra no ciclo', className: 'bg-telemetry-alert/15 text-telemetry-alert border-telemetry-alert/35' },
  EXPIRED_PENDING: { label: 'Vencida', className: 'bg-telemetry-error/15 text-telemetry-error border-telemetry-error/35' },
  EXHAUSTED: { label: 'Exaurida', className: 'bg-telemetry-error/15 text-telemetry-error border-telemetry-error/30' },
  REVOKED: { label: 'Revogada', className: 'bg-telemetry-orange/15 text-telemetry-orange-light border-telemetry-orange/35' },
  SUPERSEDED: { label: 'Substituída', className: 'bg-telemetry-elevated text-telemetry-text-muted border-telemetry-border/30' },
};

export function ExemptionStatusBadge({ status }: { status: EffectiveExemptionStatus }) {
  const cfg = STATUS_STYLE[status] ?? STATUS_STYLE.ACTIVE;
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border whitespace-nowrap ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

export function formatExemptionReason(code: string): string {
  return EXEMPTION_REASON_LABELS[code as ExemptionReasonCode] ?? code;
}

export function formatExemptionDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
}
