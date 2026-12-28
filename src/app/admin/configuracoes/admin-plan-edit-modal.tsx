'use client';

import React from 'react';
import { Modal } from '@/components/ui/modal';
import type { PlanDefinition, BillingTarget } from '@/types/billing';
import { useAdminPlanEdit } from './use-admin-plan-edit';

interface AdminPlanEditModalProps {
  open: boolean;
  plan: PlanDefinition | null;
  onClose: () => void;
  onSaved: () => void;
}

export function AdminPlanEditModal({ open, plan, onClose, onSaved }: AdminPlanEditModalProps) {
  const form = useAdminPlanEdit(plan, onSaved, onClose);
  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose} title={form.isNew ? 'Novo Plano' : `Editar ${plan?.name}`} size="lg">
      <div className="space-y-4">
        {form.error && <div role="alert" className="p-2.5 bg-telemetry-error/15 border border-telemetry-error/30 text-telemetry-error text-xs rounded-lg">{form.error}</div>}
        <form onSubmit={form.handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="admin-plan-tier-code" className="text-telemetry-text-muted block mb-1">Código do Tier</label>
              <input id="admin-plan-tier-code" disabled={!form.isNew} value={form.tierCode} onChange={(e) => form.setTierCode(e.target.value)} required className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded px-2.5 py-1.5 text-telemetry-text-primary uppercase" />
            </div>
            <div>
              <label htmlFor="admin-plan-name" className="text-telemetry-text-muted block mb-1">Nome Comercial</label>
              <input id="admin-plan-name" value={form.name} onChange={(e) => form.setName(e.target.value)} required className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded px-2.5 py-1.5 text-telemetry-text-primary" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="admin-plan-target" className="text-telemetry-text-muted block mb-1">Público</label>
              <select id="admin-plan-target" value={form.target} onChange={(e) => form.setTarget(e.target.value as BillingTarget)} className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded px-2 py-1.5 text-telemetry-text-primary">
                <option value="ATLETA_INDEPENDENTE">Atleta</option>
                <option value="TREINADOR_PARTICULAR">Treinador</option>
                <option value="GESTOR_CT">Gestor Academia</option>
                <option value="RESPONSAVEL">Responsável / Família</option>
              </select>
            </div>
            <div>
              <label htmlFor="admin-plan-monthly-price" className="text-telemetry-text-muted block mb-1">Preço Mensal (R$)</label>
              <input id="admin-plan-monthly-price" type="number" step="0.01" value={form.monthlyPrice} onChange={(e) => form.setMonthlyPrice(e.target.value)} required className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded px-2 py-1.5 text-telemetry-text-primary" />
            </div>
            <div>
              <label htmlFor="admin-plan-yearly-price" className="text-telemetry-text-muted block mb-1">Preço Anual (R$)</label>
              <input id="admin-plan-yearly-price" type="number" step="0.01" value={form.yearlyPrice} onChange={(e) => form.setYearlyPrice(e.target.value)} required className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded px-2 py-1.5 text-telemetry-text-primary" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="admin-plan-quota-athletes" className="text-telemetry-text-muted block mb-1">
                {form.target === 'RESPONSAVEL' ? 'Cota Dependentes' : 'Cota Atletas'}
              </label>
              <input id="admin-plan-quota-athletes" type="number" value={form.quotaAthletes} onChange={(e) => form.setQuotaAthletes(e.target.value)} placeholder={form.target === 'RESPONSAVEL' ? '0 (só responsável)' : 'Ilimitado'} className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded px-2 py-1.5 text-telemetry-text-primary" />
            </div>
            <div>
              <label htmlFor="admin-plan-quota-coaches" className="text-telemetry-text-muted block mb-1">Cota Treinadores</label>
              <input id="admin-plan-quota-coaches" type="number" value={form.quotaCoaches} onChange={(e) => form.setQuotaCoaches(e.target.value)} placeholder="0" className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded px-2 py-1.5 text-telemetry-text-primary" />
            </div>
            <div>
              <label htmlFor="admin-plan-extra-athlete-price" className="text-telemetry-text-muted block mb-1">Atleta Extra (R$)</label>
              <input id="admin-plan-extra-athlete-price" type="number" step="0.01" value={form.extraAthletePrice} onChange={(e) => form.setExtraAthletePrice(e.target.value)} placeholder="—" className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded px-2 py-1.5 text-telemetry-text-primary" />
            </div>
          </div>
          <div>
            <label htmlFor="admin-plan-tooltip" className="text-telemetry-text-muted block mb-1">Descrição / Tooltip</label>
            <input id="admin-plan-tooltip" value={form.tooltip} onChange={(e) => form.setTooltip(e.target.value)} className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded px-2.5 py-1.5 text-telemetry-text-primary" />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1 border-t border-telemetry-border/10">
            <div>
              <label htmlFor="admin-plan-pool-games" className="text-telemetry-text-muted block mb-1">Pool: Mín. Jogos</label>
              <input id="admin-plan-pool-games" type="number" min={1} value={form.poolMinGames} onChange={(e) => form.setPoolMinGames(e.target.value)} className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded px-2.5 py-1.5 text-telemetry-text-primary" />
            </div>
            <div>
              <label htmlFor="admin-plan-pool-athletes" className="text-telemetry-text-muted block mb-1">Pool: Mín. Atletas</label>
              <input id="admin-plan-pool-athletes" type="number" min={1} value={form.poolMinAthletes} onChange={(e) => form.setPoolMinAthletes(e.target.value)} className="w-full bg-telemetry-elevated border border-telemetry-border/20 rounded px-2.5 py-1.5 text-telemetry-text-primary" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-telemetry-border/10">
            <button type="button" onClick={onClose} className="px-3 py-1.5 rounded-lg text-telemetry-text-muted hover:text-telemetry-text-primary hover:bg-telemetry-elevated transition-colors">Cancelar</button>
            <button type="submit" disabled={form.saving} className="px-4 py-1.5 rounded-lg font-semibold bg-telemetry-blue hover:opacity-90 text-white transition-opacity disabled:opacity-50">
              {form.saving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
