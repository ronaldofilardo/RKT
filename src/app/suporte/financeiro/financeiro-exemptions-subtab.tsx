'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ExemptionHistoryItemDto } from '@/core/billing/exemption-history.logic';
import { fetchExemptionsHistory } from '../exemptions.api';
import { ExemptionDetailsDrawer } from '../exemption-details-drawer';
import { GerenciarIsencaoModal } from '../gerenciar-isencao-modal';
import { FinanceiroExemptionsFilters, type FinanceiroExemptionsFilterState } from './financeiro-exemptions-filters';
import { FinanceiroExemptionRow } from './financeiro-exemption-row';

const DEFAULT_FILTERS: FinanceiroExemptionsFilterState = {
  q: '', status: 'ALL', layer: 'ALL', reasonCode: 'ALL', from: '', to: '',
};

export function FinanceiroExemptionsSubtab({ initialStatusFilter }: { initialStatusFilter?: string }) {
  const [filters, setFilters] = useState<FinanceiroExemptionsFilterState>({ ...DEFAULT_FILTERS, status: initialStatusFilter ?? 'ALL' });
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ExemptionHistoryItemDto[]>([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inspectItem, setInspectItem] = useState<ExemptionHistoryItemDto | null>(null);
  const [manageItem, setManageItem] = useState<ExemptionHistoryItemDto | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetchExemptionsHistory({ ...filters, page, pageSize: 25 });
      setItems(res.items); setMeta({ total: res.total, totalPages: res.totalPages });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar histórico');
    } finally { setLoading(false); }
  }, [filters, page]);

  useEffect(() => { void load(); }, [load]);
  const updateFilters = (patch: Partial<FinanceiroExemptionsFilterState>) => { setFilters((prev) => ({ ...prev, ...patch })); setPage(1); };

  return (
    <div className="space-y-4">
      <FinanceiroExemptionsFilters filters={filters} onChange={updateFilters} onReset={() => { setFilters(DEFAULT_FILTERS); setPage(1); }} />
      {error && <div role="alert" className="p-3 rounded-lg bg-telemetry-error/10 border border-telemetry-error/30 text-xs text-telemetry-error">{error}</div>}
      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-telemetry-border/20 bg-telemetry-elevated/60 text-[11px] uppercase tracking-wider text-telemetry-text-muted">
              <th className="p-3">Beneficiário</th>
              <th className="p-3">Camada / Plano</th>
              <th className="p-3">Regra / Consumo</th>
              <th className="p-3">Status / Motivo</th>
              <th className="p-3">Encerramento</th>
              <th className="p-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="p-6 text-center text-sm text-telemetry-text-muted">Carregando histórico de isenções...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={6} className="p-6 text-center text-sm text-telemetry-text-muted">Nenhuma isenção encontrada com os filtros selecionados.</td></tr>
            ) : (
              items.map((item) => <FinanceiroExemptionRow key={item.id} item={item} onInspect={setInspectItem} onManage={setManageItem} />)
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs text-telemetry-text-muted">
        <span>{meta.total} registro(s) · Página {page} de {meta.totalPages}</span>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 rounded-lg border border-telemetry-border/30 disabled:opacity-40">Anterior</button>
          <button type="button" disabled={page >= meta.totalPages || loading} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 rounded-lg border border-telemetry-border/30 disabled:opacity-40">Próxima</button>
        </div>
      </div>

      {inspectItem && (
        <ExemptionDetailsDrawer
          open targetType={inspectItem.targetType} targetId={inspectItem.targetId}
          targetName={inspectItem.targetName} targetSubtitle={inspectItem.targetSubtitle}
          onClose={() => setInspectItem(null)}
          onManage={() => { setManageItem(inspectItem); setInspectItem(null); }}
        />
      )}
      {manageItem && (
        <GerenciarIsencaoModal
          open onOpenChange={(o) => !o && setManageItem(null)}
          targetType={manageItem.targetType} targetId={manageItem.targetId} targetName={manageItem.targetName}
          onChanged={() => void load()}
        />
      )}
    </div>
  );
}
