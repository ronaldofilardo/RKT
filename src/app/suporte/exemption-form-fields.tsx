'use client';

import {
  EXEMPTION_REASON_LABELS,
  type ExemptionCombineMode,
  type ExemptionReasonCode,
  type GrantedGuardianPlanTier,
} from '@/core/billing/exemption-policy.types';
import type { ExemptionTargetProfile } from './exemptions.api';
import { ExemptionGuardianPlanField } from './exemption-guardian-plan-field';
import { ExemptionDiscountFields } from './exemption-discount-fields';
import { ExemptionCombineSelector } from './exemption-combine-selector';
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
  const bothEnabled = form.timeEnabled && form.matchesEnabled;
  const isAndMode = bothEnabled && form.combineMode === 'AND';
  const showGuardianPlan = Boolean(targetProfile?.isGuardian && !targetProfile?.hasActiveSubscription && (form.timeEnabled || form.matchesEnabled));

  const handleCombineChange = (combineMode: ExemptionCombineMode) => {
    onChange(combineMode === 'AND' ? { combineMode, autoRenew: false, maxCycles: form.maxCycles || '2' } : { combineMode });
  };

  return (
    <div className="space-y-4">
      <fieldset className="p-3 rounded-xl bg-telemetry-card border border-telemetry-border/20 space-y-2.5">
        <legend className="text-xs font-semibold text-telemetry-text-primary px-1">Camada 1 — Acesso Gratuito</legend>
        <label className="flex items-center gap-2 text-xs text-telemetry-text-primary">
          <input type="checkbox" checked={form.timeEnabled} onChange={(e) => onChange({ timeEnabled: e.target.checked })} />
          Isenção por Prazo (ciclos de 30 dias)
        </label>
        {form.timeEnabled && (
          <div className="pl-5 grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label className={`flex items-center gap-2 text-xs ${isAndMode ? 'text-telemetry-text-muted/50' : 'text-telemetry-text-muted'}`}>
              <input type="checkbox" checked={!isAndMode && form.autoRenew} disabled={isAndMode} onChange={(e) => onChange({ autoRenew: e.target.checked })} />
              Renovar a cada 30 dias automaticamente
            </label>
            <input type="number" min={1} max={120} placeholder={isAndMode ? 'Qtd. ciclos de 30d (ex.: 2 = 60d)' : 'Máx. ciclos (opcional)'} value={form.maxCycles} onChange={(e) => onChange({ maxCycles: e.target.value })} className={inputCls} />
          </div>
        )}
        {bothEnabled && <ExemptionCombineSelector value={form.combineMode} onChange={handleCombineChange} />}
        <label className="flex items-center gap-2 text-xs text-telemetry-text-primary">
          <input type="checkbox" checked={form.matchesEnabled} onChange={(e) => onChange({ matchesEnabled: e.target.checked })} />
          Isenção por Número de Partidas
        </label>
        {form.matchesEnabled && (
          <div className="pl-5 space-y-1">
            <input type="number" min={1} max={10000} placeholder={isAndMode ? 'Total de partidas do pacote (ex.: 30)' : 'Quantidade de partidas (ex.: 10)'} value={form.matchLimit} onChange={(e) => onChange({ matchLimit: e.target.value })} className={inputCls} />
            {form.timeEnabled && form.autoRenew && !isAndMode && (
              <p className="text-[11px] text-telemetry-text-muted">Com prazo renovável ativo, a franquia reinicia a cada ciclo de 30 dias.</p>
            )}
          </div>
        )}
        {showGuardianPlan && (
          <ExemptionGuardianPlanField value={form.grantedPlanTier} isBasicGuardian={Boolean(targetProfile?.isBasicGuardian)} onChange={(grantedPlanTier) => onChange({ grantedPlanTier })} />
        )}
      </fieldset>

      <ExemptionDiscountFields discountEnabled={form.discountEnabled} discountMode={form.discountMode} discountValue={form.discountValue} durationCycles={form.durationCycles} inputCls={inputCls} onChange={onChange} />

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
