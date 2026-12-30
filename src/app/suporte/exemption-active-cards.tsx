'use client';

import { useState } from 'react';
import type { TargetExemptionsResponse } from './exemptions.api';
import {
  GRANTED_GUARDIAN_PLAN_LABELS,
  isGrantedGuardianPlanTier,
  type ExemptionRevokeMode,
} from '@/core/billing/exemption-policy.types';
import { ExemptionRevokeConfirm } from './exemption-revoke-confirm';

interface ExemptionActiveCardsProps {
  data: TargetExemptionsResponse | null;
  busy: boolean;
  onRevoke: (exemptionId: string, mode: ExemptionRevokeMode, revokeReason?: string) => void;
}

export function ExemptionActiveCards({ data, busy, onRevoke }: ExemptionActiveCardsProps) {
  const [pending, setPending] = useState<{ id: string; mode: ExemptionRevokeMode } | null>(null);
  if (!data?.accessGrant && !data?.feeDiscount) return null;
  const ag = data.accessGrant;
  const fd = data.feeDiscount;

  const confirmRevoke = (reason?: string) => {
    if (!pending) return;
    const { id, mode } = pending;
    setPending(null);
    onRevoke(id, mode, reason);
  };

  return (
    <div className="space-y-3 border-b border-telemetry-border/20 pb-4">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-telemetry-text-muted">Isenções Ativas</h4>
      {ag && (
        <div className="p-3 rounded-xl bg-telemetry-card border border-telemetry-volt/30 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-telemetry-volt">Camada 1 — Acesso Gratuito</span>
              {isGrantedGuardianPlanTier(ag.grantedPlanTier) && (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-telemetry-blue/15 text-telemetry-blue-light border border-telemetry-blue/35">
                  Plano: {GRANTED_GUARDIAN_PLAN_LABELS[ag.grantedPlanTier]}
                </span>
              )}
              {ag.revokeMode === 'END_OF_CYCLE' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-telemetry-alert/15 text-telemetry-alert border border-telemetry-alert/35">
                  Encerra ao fim do ciclo atual
                </span>
              )}
            </div>
            <span className="text-xs text-telemetry-text-muted">{data.accessEvaluation?.message}</span>
          </div>
          <div className="flex flex-wrap gap-2 justify-end">
            {ag.timeEnabled && ag.autoRenew && (
              <button
                type="button" disabled={busy}
                onClick={() => setPending({ id: ag.id, mode: 'END_OF_CYCLE' })}
                className="px-2.5 py-1 text-xs rounded-lg border border-telemetry-alert/40 text-telemetry-alert hover:bg-telemetry-alert/10 disabled:opacity-50"
              >
                Encerrar ao fim do ciclo atual
              </button>
            )}
            <button
              type="button" disabled={busy}
              onClick={() => setPending({ id: ag.id, mode: 'IMMEDIATE' })}
              className="px-2.5 py-1 text-xs rounded-lg border border-telemetry-error/40 text-telemetry-error hover:bg-telemetry-error/10 disabled:opacity-50"
            >
              Desabilitar agora (sem degustação)
            </button>
          </div>
          {pending?.id === ag.id && (
            <ExemptionRevokeConfirm mode={pending.mode} busy={busy} onConfirm={confirmRevoke} onCancel={() => setPending(null)} />
          )}
        </div>
      )}
      {fd && (
        <div className="p-3 rounded-xl bg-telemetry-card border border-telemetry-blue/30 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs">
              <p className="font-semibold text-telemetry-blue">Camada 2 — Desconto na Mensalidade</p>
              <p className="text-telemetry-text-muted">
                {fd.discountPercent ? `${fd.discountPercent}% off` : `R$ ${((fd.discountFixedCents ?? 0) / 100).toFixed(2)} off`}
                {fd.durationCycles ? ` · ${fd.durationCycles} fatura(s)` : ' · contínuo'}
              </p>
            </div>
            <button
              type="button" disabled={busy}
              onClick={() => setPending({ id: fd.id, mode: 'IMMEDIATE' })}
              className="px-2.5 py-1 text-xs rounded-lg border border-telemetry-error/40 text-telemetry-error hover:bg-telemetry-error/10 disabled:opacity-50"
            >
              Revogar desconto
            </button>
          </div>
          {pending?.id === fd.id && (
            <ExemptionRevokeConfirm mode="IMMEDIATE" busy={busy} onConfirm={confirmRevoke} onCancel={() => setPending(null)} />
          )}
        </div>
      )}
    </div>
  );
}
