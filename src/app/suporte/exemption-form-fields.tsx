'use client';

import { EXEMPTION_REASON_LABELS, type ExemptionReasonCode } from '@/core/billing/exemption-policy.types';
import { buildExemptionSummaryFromForm } from './gerenciar-isencao.logic';

export interface ExemptionFormState {
  timeEnabled: boolean;
  autoRenew: boolean;
  maxCycles: string;
  matchesEnabled: boolean;
  matchLimit: string;
  discountEnabled: boolean;
  discountMode: 'PERCENT' | 'FIXED';
  discountValue: string;
  durationCycles: string;
  reasonCode: ExemptionReasonCode;
  notes: string;
}

interface ExemptionFormFieldsProps {
  form: ExemptionFormState;
  onChange: (patch: Partial<ExemptionFormState>) => void;
}

export function ExemptionFormFields({ form, onChange }: ExemptionFormFieldsProps) {
  const inputCls = 'w-full bg-telemetry-elevated/40 border border-telemetry-border/30 rounded-lg px-2.5 py-1.5 text-xs text-telemetry-text-primary';
  const summary = buildExemptionSummaryFromForm(form);
  const isPercent = form.discountMode === 'PERCENT';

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
            <label className="flex items-center gap-2 text-xs text-telemetry-text-muted">
              <input type="checkbox" checked={form.autoRenew} onChange={(e) => onChange({ autoRenew: e.target.checked })} />
              Renovar a cada 30 dias automaticamente
            </label>
            <input type="number" min={1} max={120} placeholder="Máx. ciclos (opcional)" value={form.maxCycles} onChange={(e) => onChange({ maxCycles: e.target.value })} className={inputCls} />
          </div>
        )}
        <label className="flex items-center gap-2 text-xs text-telemetry-text-primary">
          <input type="checkbox" checked={form.matchesEnabled} onChange={(e) => onChange({ matchesEnabled: e.target.checked })} />
          Isenção por Número de Partidas
        </label>
        {form.matchesEnabled && (
          <div className="pl-5 space-y-1">
            <input type="number" min={1} max={10000} placeholder="Quantidade de partidas (ex.: 10)" value={form.matchLimit} onChange={(e) => onChange({ matchLimit: e.target.value })} className={inputCls} />
            {form.timeEnabled && form.autoRenew && (
              <p className="text-[11px] text-telemetry-text-muted">Com prazo renovável ativo, a franquia reinicia a cada ciclo de 30 dias.</p>
            )}
          </div>
        )}
      </fieldset>

      <fieldset className="p-3 rounded-xl bg-telemetry-card border border-telemetry-border/20 space-y-2.5">
        <legend className="text-xs font-semibold text-telemetry-text-primary px-1">Camada 2 — Desconto na Mensalidade / Anuidade</legend>
        <label className="flex items-center gap-2 text-xs text-telemetry-text-primary">
          <input type="checkbox" checked={form.discountEnabled} onChange={(e) => onChange({ discountEnabled: e.target.checked })} />
          Aplicar desconto na mensalidade/anuidade (checkout e assinatura ativa)
        </label>
        {form.discountEnabled && (
          <div className="pl-5 space-y-1.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select aria-label="Tipo de desconto" value={form.discountMode} onChange={(e) => onChange({ discountMode: e.target.value as 'PERCENT' | 'FIXED' })} className={inputCls}>
                <option value="PERCENT">Percentual (1–99%)</option>
                <option value="FIXED">Valor fixo (R$)</option>
              </select>
              <input type="number" min={1} max={isPercent ? 99 : 5000} placeholder={isPercent ? '% off' : 'R$ off'} value={form.discountValue} onChange={(e) => onChange({ discountValue: e.target.value })} className={inputCls} />
              <input type="number" min={1} max={120} placeholder="Nº faturas (vazio = contínuo)" value={form.durationCycles} onChange={(e) => onChange({ durationCycles: e.target.value })} className={inputCls} />
            </div>
            <p className="text-[11px] text-telemetry-text-muted">Nº faturas: no plano Mensal = meses; no plano Anual = anos (faturas anuais).</p>
          </div>
        )}
      </fieldset>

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
