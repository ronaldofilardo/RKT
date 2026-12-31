'use client';

import {
  GRANTED_GUARDIAN_PLAN_LABELS,
  isGrantedGuardianPlanTier,
} from '@/core/billing/exemption-policy.types';
import type { ExemptionHistoryItemDto } from '@/core/billing/exemption-history.logic';
import type { TargetExemptionsResponse } from './exemptions.api';
import { formatExemptionDateTime, formatExemptionReason } from './exemption-status-badge';

function ActiveAccessGrantCard({
  data,
  meta,
}: {
  data: TargetExemptionsResponse;
  meta: ExemptionHistoryItemDto | null;
}) {
  const planTier = data.accessGrant?.grantedPlanTier;
  return (
    <div className="p-3.5 rounded-xl bg-telemetry-card border border-telemetry-volt/30 space-y-1.5 text-xs">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="font-semibold text-telemetry-volt">Camada 1 — Acesso Gratuito</span>
        {isGrantedGuardianPlanTier(planTier) && (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-telemetry-blue/15 text-telemetry-blue-light border border-telemetry-blue/35">
            Plano: {GRANTED_GUARDIAN_PLAN_LABELS[planTier]}
          </span>
        )}
      </div>
      <p className="text-telemetry-text-primary">{meta?.summary ?? data.accessEvaluation?.message}</p>
      {data.accessEvaluation && <p className="text-[11px] text-telemetry-text-muted">{data.accessEvaluation.message}</p>}
      {meta && (
        <p className="text-[11px] text-telemetry-text-muted pt-1 border-t border-telemetry-border/10">
          Por {meta.grantedByName ?? 'Suporte'} em {formatExemptionDateTime(meta.grantedAt)} · {formatExemptionReason(meta.reasonCode)}
        </p>
      )}
      {meta?.notes && <p className="text-[11px] italic text-telemetry-text-secondary">Obs.: {meta.notes}</p>}
    </div>
  );
}

function ActiveFeeDiscountCard({ meta }: { meta: ExemptionHistoryItemDto | null }) {
  return (
    <div className="p-3.5 rounded-xl bg-telemetry-card border border-telemetry-blue/30 space-y-1 text-xs">
      <p className="font-semibold text-telemetry-blue">Camada 2 — Desconto na Mensalidade</p>
      <p className="text-telemetry-text-primary">{meta?.summary}</p>
      {meta && (
        <p className="text-[11px] text-telemetry-text-muted">
          Por {meta.grantedByName ?? 'Suporte'} em {formatExemptionDateTime(meta.grantedAt)} · {formatExemptionReason(meta.reasonCode)}
        </p>
      )}
    </div>
  );
}

export function ExemptionDetailsActiveSummary({ data }: { data: TargetExemptionsResponse }) {
  const history = data.history ?? [];
  const activeAccessMeta = data.accessGrant ? (history.find((h) => h.id === data.accessGrant?.id) ?? null) : null;
  const activeDiscountMeta = data.feeDiscount ? (history.find((h) => h.id === data.feeDiscount?.id) ?? null) : null;

  return (
    <section className="space-y-2.5">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-telemetry-text-muted">Política Vigente</h4>
      {!data.accessGrant && !data.feeDiscount && (
        <p className="text-xs text-telemetry-text-muted">Nenhuma isenção ativa no momento.</p>
      )}
      {data.accessGrant && <ActiveAccessGrantCard data={data} meta={activeAccessMeta} />}
      {data.feeDiscount && <ActiveFeeDiscountCard meta={activeDiscountMeta} />}
    </section>
  );
}
