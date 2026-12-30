'use client';

interface ExemptionDiscountFieldsProps {
  discountEnabled: boolean;
  discountMode: 'PERCENT' | 'FIXED';
  discountValue: string;
  durationCycles: string;
  inputCls: string;
  onChange: (patch: {
    discountEnabled?: boolean;
    discountMode?: 'PERCENT' | 'FIXED';
    discountValue?: string;
    durationCycles?: string;
  }) => void;
}

export function ExemptionDiscountFields({
  discountEnabled,
  discountMode,
  discountValue,
  durationCycles,
  inputCls,
  onChange,
}: ExemptionDiscountFieldsProps) {
  const isPercent = discountMode === 'PERCENT';
  return (
    <fieldset className="p-3 rounded-xl bg-telemetry-card border border-telemetry-border/20 space-y-2.5">
      <legend className="text-xs font-semibold text-telemetry-text-primary px-1">
        Camada 2 — Desconto na Mensalidade / Anuidade
      </legend>
      <label className="flex items-center gap-2 text-xs text-telemetry-text-primary">
        <input
          type="checkbox"
          checked={discountEnabled}
          onChange={(e) => onChange({ discountEnabled: e.target.checked })}
        />
        Aplicar desconto na mensalidade/anuidade (checkout e assinatura ativa)
      </label>
      {discountEnabled && (
        <div className="pl-5 space-y-1.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              aria-label="Tipo de desconto"
              value={discountMode}
              onChange={(e) => onChange({ discountMode: e.target.value as 'PERCENT' | 'FIXED' })}
              className={inputCls}
            >
              <option value="PERCENT">Percentual (1–99%)</option>
              <option value="FIXED">Valor fixo (R$)</option>
            </select>
            <input
              type="number"
              min={1}
              max={isPercent ? 99 : 5000}
              placeholder={isPercent ? '% off' : 'R$ off'}
              value={discountValue}
              onChange={(e) => onChange({ discountValue: e.target.value })}
              className={inputCls}
            />
            <input
              type="number"
              min={1}
              max={120}
              placeholder="Nº faturas (vazio = contínuo)"
              value={durationCycles}
              onChange={(e) => onChange({ durationCycles: e.target.value })}
              className={inputCls}
            />
          </div>
          <p className="text-[11px] text-telemetry-text-muted">
            Nº faturas: no plano Mensal = meses; no plano Anual = anos (faturas anuais).
          </p>
        </div>
      )}
    </fieldset>
  );
}
