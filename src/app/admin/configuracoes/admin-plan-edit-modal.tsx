'use client';

import React from 'react';
import { Modal } from '@/components/ui/modal';
import type { PlanDefinition } from '@/types/billing';
import { useAdminPlanEdit } from './use-admin-plan-edit';
import { AdminPlanPricePoolFields } from './admin-plan-price-pool-fields';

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
        <form method="post" noValidate onSubmit={form.handleSubmit} className="space-y-3 text-xs">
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
          <AdminPlanPricePoolFields form={form} />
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
