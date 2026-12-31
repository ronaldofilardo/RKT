'use client';

import {
  EXEMPTION_REASON_LABELS,
  type ExemptionCombineMode,
  type ExemptionReasonCode,
  type GrantedGuardianPlanTier,
} from '@/core/billing/exemption-policy.types';
import type { ExemptionTargetProfile } from './exemptions.api';
import { ExemptionAccessGrantFields } from './exemption-access-grant-fields';
import { ExemptionDiscountFields } from './exemption-discount-fields';
import { buildExemptionSummaryFromForm } from './gerenciar-isencao.logic';

export interface ExemptionFormState {
  timeEnabled: boolean;
  autoRenew: boolean;
  maxCycles: string;
  matchesEnabled: boolean;
  matchLimit: string;
  combineMode: ExemptionCombineMode;
  grantedPlanTier: GrantedGuardianPlanTier | '';
  discountEnabled: boolean;
  discountMode: 'PERCENT' | 'FIXED';
  discountValue: string;
  durationCycles: string;
  reasonCode: ExemptionReasonCode;
  notes: string;
}

interface ExemptionFormFieldsProps {
  form: ExemptionFormState;
  targetProfile?: ExemptionTargetProfile;
  onChange: (patch: Partial<ExemptionFormState>) => void;
}

export function ExemptionFormFields({ form, targetProfile, onChange }: ExemptionFormFieldsProps) {
  const inputCls = 'w-full bg-telemetry-elevated/40 border border-telemetry-border/30 rounded-lg px-2.5 py-1.5 text-xs text-telemetry-text-primary';
  const summary = buildExemptionSummaryFromForm(form);

  return (
    <div className="space-y-4">
      <ExemptionAccessGrantFields form={form} targetProfile={targetProfile} inputCls={inputCls} onChange={onChange} />
      <ExemptionDiscountFields
        discountEnabled={form.discountEnabled}
        discountMode={form.discountMode}
        discountValue={form.discountValue}
        durationCycles={form.durationCycles}
        inputCls={inputCls}
        onChange={onChange}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <select aria-label="Motivo da isenção" value={form.reasonCode} onChange={(e) => onChange({ reasonCode: e.target.value as ExemptionReasonCode })} className={inputCls}>
          {(Object.entries(EXEMPTION_REASON_LABELS) as Array<[ExemptionReasonCode, string]>).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </select>
        <input type="text" maxLength={500} placeholder="Observação (opcional)" value={form.notes} onChange={(e) => onChange({ notes: e.target.value })} className={inputCls} />
      </div>

      <div className="p-3 rounded-xl bg-telemetry-elevated/40 border border-telemetry-border/20 text-xs text-telemetry-text-secondary">
        <strong className="text-telemetry-text-primary">Resumo:</strong> {summary}
      </div>
    </div>
  );
}
