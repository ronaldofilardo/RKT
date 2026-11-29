'use client';

import React, { useState } from 'react';
import { AdminPlansCatalog } from './admin-plans-catalog';

export type OperationalSettingTab = 'planos';

export function AdminOperationalSettings() {
  const [activeTab] = useState<OperationalSettingTab>('planos');

  return (
    <div className="mt-8 pt-6 border-t border-telemetry-border/20 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-telemetry-text-primary">Configurações Operacionais</h2>
          <p className="text-sm text-telemetry-text-muted">Parâmetros globais do sistema, precificação e regras de planos.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-telemetry-elevated text-telemetry-text-primary border border-telemetry-border/20 shadow-sm"
          >
            Planos & Precificação
          </button>
        </div>
      </div>

      {activeTab === 'planos' && <AdminPlansCatalog />}
    </div>
  );
}
