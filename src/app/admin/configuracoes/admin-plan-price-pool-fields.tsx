'use client';

import { FormField } from '@/components/ui/form-field';
import type { BillingTarget } from '@/types/billing';
import type { AdminPlanEditForm } from './use-admin-plan-edit';
import {
  validateOptionalQuota,
  validatePlanPrice,
  validatePoolMinAthletes,
  validatePoolMinGames,
} from './admin-plan-validation.logic';

const LABEL_CLS = 'text-xs text-telemetry-text-muted';
const INPUT_CLS = 'px-2.5 py-1.5 text-xs';
const validateRequiredPrice = (v: string) => validatePlanPrice(v, true);
const validateOptionalPrice = (v: string) => validatePlanPrice(v, false);

export function AdminPlanPricePoolFields({ form }: { form: AdminPlanEditForm }) {
  const quotaLabel = form.target === 'RESPONSAVEL' ? 'Cota Dependentes' : 'Cota Atletas';
  const quotaPh = form.target === 'RESPONSAVEL' ? '0 (só responsável)' : 'Ilimitado';

  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label htmlFor="admin-plan-target" className="text-telemetry-text-muted block mb-1">Público</label>
          <select
            id="admin-plan-target"
            value={form.target}
            onChange={(e) => form.setTarget(e.target.value as BillingTarget)}
            className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded-lg px-2 py-2 text-xs text-telemetry-text-primary"
          >
            <option value="ATLETA_INDEPENDENTE">Atleta</option>
            <option value="TREINADOR_PARTICULAR">Treinador</option>
            <option value="GESTOR_CT">Gestor Academia</option>
            <option value="RESPONSAVEL">Responsável / Família</option>
          </select>
        </div>
        <FormField
          id="admin-plan-monthly-price" label="Preço Mensal (R$)" type="text" inputMode="decimal" required
          value={form.monthlyPrice} onChange={form.setMonthlyPrice} validate={validateRequiredPrice}
          labelClassName={LABEL_CLS} className={INPUT_CLS} placeholder="Ex: 19,99"
        />
        <FormField
          id="admin-plan-yearly-price" label="Preço Anual (R$)" type="text" inputMode="decimal" required
          value={form.yearlyPrice} onChange={form.setYearlyPrice} validate={validateRequiredPrice}
          labelClassName={LABEL_CLS} className={INPUT_CLS} placeholder="Ex: 199,99"
        />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <FormField
          id="admin-plan-quota-athletes" label={quotaLabel} type="number" min={0}
          value={form.quotaAthletes} onChange={form.setQuotaAthletes} validate={validateOptionalQuota}
          labelClassName={LABEL_CLS} className={INPUT_CLS} placeholder={quotaPh}
        />
        <FormField
          id="admin-plan-quota-coaches" label="Cota Treinadores" type="number" min={0}
          value={form.quotaCoaches} onChange={form.setQuotaCoaches} validate={validateOptionalQuota}
          labelClassName={LABEL_CLS} className={INPUT_CLS} placeholder="0"
        />
        <FormField
          id="admin-plan-extra-athlete-price" label="Atleta Extra (R$)" type="text" inputMode="decimal"
          value={form.extraAthletePrice} onChange={form.setExtraAthletePrice} validate={validateOptionalPrice}
          labelClassName={LABEL_CLS} className={INPUT_CLS} placeholder="—"
        />
      </div>
      <FormField
        id="admin-plan-tooltip" label="Descrição / Tooltip"
        value={form.tooltip} onChange={form.setTooltip}
        labelClassName={LABEL_CLS} className={INPUT_CLS}
      />
      <div className="grid grid-cols-2 gap-3 pt-1 border-t border-telemetry-border/10">
        <FormField
          id="admin-plan-pool-games" label="Pool: Mín. Jogos" type="number" min={1}
          value={form.poolMinGames} onChange={form.setPoolMinGames} validate={validatePoolMinGames}
          labelClassName={LABEL_CLS} className={INPUT_CLS}
        />
        <FormField
          id="admin-plan-pool-athletes" label="Pool: Mín. Atletas (LGPD ≥ 10)" type="number" min={10}
          value={form.poolMinAthletes} onChange={form.setPoolMinAthletes} validate={validatePoolMinAthletes}
          labelClassName={LABEL_CLS} className={INPUT_CLS}
        />
      </div>
    </>
  );
}
