'use client';

import React, { useState, useEffect } from 'react';
import type { FinanceiroSubtab } from './financeiro/financeiro-types';
import { FinanceiroSubtabNav } from './financeiro/financeiro-subtab-nav';
import { FinanceiroOverviewSubtab } from './financeiro/financeiro-overview-subtab';
import { FinanceiroUsersSubtab } from './financeiro/financeiro-users-subtab';
import { FinanceiroExemptionsSubtab } from './financeiro/financeiro-exemptions-subtab';
import { FinanceiroInvoicesSubtab } from './financeiro/financeiro-invoices-subtab';

export function FinanceiroSection() {
  const [subtab, setSubtab] = useState<FinanceiroSubtab>('visao-geral');
  const [exemptionsInitialStatus, setExemptionsInitialStatus] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('subtab') as FinanceiroSubtab;
      if (q && ['visao-geral', 'usuarios', 'isencoes', 'cobrancas'].includes(q)) {
        setSubtab(q);
      }
    }
  }, []);

  const openExemptionsHistory = (statusFilter?: string) => {
    setExemptionsInitialStatus(statusFilter);
    setSubtab('isencoes');
  };

  return (
    <div className="p-0 sm:p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-telemetry-text-primary">Financeiro</h2>
        <p className="text-xs text-telemetry-text-muted">
          Gestão de assinaturas, isenções e cobranças da plataforma.
        </p>
      </div>

      <FinanceiroSubtabNav currentTab={subtab} onTabChange={(tab) => { setExemptionsInitialStatus(undefined); setSubtab(tab); }} />

      <div>
        {subtab === 'visao-geral' && <FinanceiroOverviewSubtab onOpenExemptions={openExemptionsHistory} />}
        {subtab === 'usuarios' && <FinanceiroUsersSubtab />}
        {subtab === 'isencoes' && <FinanceiroExemptionsSubtab key={exemptionsInitialStatus ?? 'default'} initialStatusFilter={exemptionsInitialStatus} />}
        {subtab === 'cobrancas' && <FinanceiroInvoicesSubtab />}
      </div>
    </div>
  );
}
