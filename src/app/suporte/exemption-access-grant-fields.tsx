'use client';

import type { ExemptionCombineMode } from '@/core/billing/exemption-policy.types';
import type { ExemptionTargetProfile } from './exemptions.api';
import { ExemptionGuardianPlanField } from './exemption-guardian-plan-field';
import { ExemptionCombineSelector } from './exemption-combine-selector';
import type { ExemptionFormState } from './exemption-form-fields';

interface ExemptionAccessGrantFieldsProps {
  form: ExemptionFormState;
  targetProfile?: ExemptionTargetProfile;
  inputCls: string;
  onChange: (patch: Partial<ExemptionFormState>) => void;
}

function TimeExemptionInputs({ form, isAndMode, inputCls, onChange }: {
  form: ExemptionFormState; isAndMode: boolean; inputCls: string; onChange: (patch: Partial<ExemptionFormState>) => void;
}) {
  return (
    <div className="pl-5 grid grid-cols-1 sm:grid-cols-2 gap-2">
      <label className={`flex items-center gap-2 text-xs ${isAndMode ? 'text-telemetry-text-muted/50' : 'text-telemetry-text-muted'}`}>
        <input type="checkbox" checked={!isAndMode && form.autoRenew} disabled={isAndMode} onChange={(e) => onChange({ autoRenew: e.target.checked })} />
        Renovar a cada 30 dias automaticamente
      </label>
      <input type="number" min={1} max={120} placeholder={isAndMode ? 'Qtd. ciclos de 30d (ex.: 2 = 60d)' : 'Máx. ciclos (opcional)'} value={form.maxCycles} onChange={(e) => onChange({ maxCycles: e.target.value })} className={inputCls} />
    </div>
  );
}

function MatchesExemptionInputs({ form, isAndMode, inputCls, onChange }: {
  form: ExemptionFormState; isAndMode: boolean; inputCls: string; onChange: (patch: Partial<ExemptionFormState>) => void;
}) {
  const showRenewHint = form.timeEnabled && form.autoRenew && !isAndMode;
  return (
    <div className="pl-5 space-y-1">
      <input type="number" min={1} max={10000} placeholder={isAndMode ? 'Total de partidas do pacote (ex.: 30)' : 'Quantidade de partidas (ex.: 10)'} value={form.matchLimit} onChange={(e) => onChange({ matchLimit: e.target.value })} className={inputCls} />
      {showRenewHint && (
        <p className="text-[11px] text-telemetry-text-muted">Com prazo renovável ativo, a franquia reinicia a cada ciclo de 30 dias.</p>
      )}
    </div>
  );
}

export function ExemptionAccessGrantFields({ form, targetProfile, inputCls, onChange }: ExemptionAccessGrantFieldsProps) {
  const bothEnabled = form.timeEnabled && form.matchesEnabled;
  const isAndMode = bothEnabled && form.combineMode === 'AND';
  const showGuardianPlan = Boolean(targetProfile?.isGuardian && !targetProfile?.hasActiveSubscription && (form.timeEnabled || form.matchesEnabled));
  const handleCombineChange = (combineMode: ExemptionCombineMode) => {
    onChange(combineMode === 'AND' ? { combineMode, autoRenew: false, maxCycles: form.maxCycles || '2' } : { combineMode });
  };

  return (
    <fieldset className="p-3 rounded-xl bg-telemetry-card border border-telemetry-border/20 space-y-2.5">
      <legend className="text-xs font-semibold text-telemetry-text-primary px-1">Camada 1 — Acesso Gratuito</legend>
      <label className="flex items-center gap-2 text-xs text-telemetry-text-primary">
        <input type="checkbox" checked={form.timeEnabled} onChange={(e) => onChange({ timeEnabled: e.target.checked })} />
        Isenção por Prazo (ciclos de 30 dias)
      </label>
      {form.timeEnabled && <TimeExemptionInputs form={form} isAndMode={isAndMode} inputCls={inputCls} onChange={onChange} />}
      {bothEnabled && <ExemptionCombineSelector value={form.combineMode} onChange={handleCombineChange} />}
      <label className="flex items-center gap-2 text-xs text-telemetry-text-primary">
        <input type="checkbox" checked={form.matchesEnabled} onChange={(e) => onChange({ matchesEnabled: e.target.checked })} />
        Isenção por Número de Partidas
      </label>
      {form.matchesEnabled && <MatchesExemptionInputs form={form} isAndMode={isAndMode} inputCls={inputCls} onChange={onChange} />}
      {showGuardianPlan && (
        <ExemptionGuardianPlanField
          value={form.grantedPlanTier}
          isBasicGuardian={Boolean(targetProfile?.isBasicGuardian)}
          onChange={(grantedPlanTier) => onChange({ grantedPlanTier })}
        />
      )}
    </fieldset>
  );
}
