'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ClosureOrigin, ClosureEntityKind } from '@/domain/account-closure-audit-rules';
import type { ClosureAuditResponse } from './encerramentos-types';
import { EncerramentoEntityCard } from './encerramento-entity-card';
import { fetchEncerramentosAudit } from './encerramentos.api';
import { buildOriginFilterButtons, filterEncerramentos } from './encerramentos-filter.logic';
import { OverdueAnonymizePanel } from './overdue-anonymize-panel';

export function EncerramentosSection() {
  const [data, setData] = useState<ClosureAuditResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [originFilter, setOriginFilter] = useState<'ALL' | ClosureOrigin>('ALL');
  const [kindFilter, setKindFilter] = useState<'ALL' | ClosureEntityKind>('ALL');

  useEffect(() => {
    void fetchEncerramentosAudit()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () => filterEncerramentos(data, search, originFilter, kindFilter),
    [data, search, originFilter, kindFilter],
  );

  if (loading) return <div className="p-6 text-sm text-telemetry-text-muted">Carregando contas encerradas...</div>;

  const summary = data?.summary;
  const originButtons = buildOriginFilterButtons(summary);

  return (
    <div className="p-0 sm:p-6 space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-telemetry-text-primary">Contas Encerradas & Inadimplentes</h2>
        <p className="text-xs text-telemetry-text-muted">
          Clubes e treinadores particulares encerrados por solicitação, falta de pagamento ou em atraso recente, com os usuários afetados ({summary?.totalImpactedUsers ?? 0} no total).
        </p>
      </div>

      <OverdueAnonymizePanel />

      <div className="flex flex-col lg:flex-row gap-3 justify-between bg-telemetry-card p-3 rounded-xl border border-telemetry-border/20">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por clube, treinador, usuário ou e-mail..."
          className="w-full lg:w-80 bg-telemetry-elevated border border-telemetry-border/20 rounded-lg px-3 py-1.5 text-xs text-telemetry-text-primary placeholder-telemetry-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue focus-visible:border-telemetry-blue"
        />
        <div className="flex flex-wrap gap-2">
          {originButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setOriginFilter(btn.id)}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                originFilter === btn.id ? 'bg-telemetry-blue text-white' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'
              }`}
            >
              {btn.label}
            </button>
          ))}
          <select
            aria-label="Filtrar por tipo de conta"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as 'ALL' | ClosureEntityKind)}
            className="bg-telemetry-elevated border border-telemetry-border/20 rounded-md px-2.5 py-1 text-xs text-telemetry-text-primary"
          >
            <option value="ALL">Clubes e Treinadores</option>
            <option value="CLUB">Somente Clubes</option>
            <option value="PERSONAL_COACH">Somente Treinadores</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((item) => <EncerramentoEntityCard key={item.id} item={item} />)}
        {filtered.length === 0 && (
          <div className="bg-telemetry-card rounded-xl border border-telemetry-border/20 p-8 text-center text-sm text-telemetry-text-muted">
            Nenhuma conta encontrada para os filtros selecionados.
          </div>
        )}
      </div>
    </div>
  );
}
