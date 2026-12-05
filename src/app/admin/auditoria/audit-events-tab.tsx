'use client';

import { useState } from 'react';
import { AUDIT_DOMAINS, formatShortHash } from '@/core/audit/audit-catalog';
import { AuditFilterBar } from './audit-filter-bar';
import { useAuditEvents } from './use-audit-events';

const DOMAIN_CHIP_BASE = 'px-3 py-1 text-xs font-medium rounded-full border transition-colors';

/** Aba 4.10: Trilha Unificada de Auditoria com chips de domínio, cursor e inspeção de metadados. */
export function AuditEventsTab({ onForbidden }: { onForbidden: () => void }) {
  const { domain, selectDomain, filters, setFilters, items, nextCursor, loading, error, apply, clear, loadMore } = useAuditEvents(onForbidden);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por domínio">
        <button
          type="button"
          onClick={() => selectDomain('')}
          className={`${DOMAIN_CHIP_BASE} ${domain === '' ? 'border-telemetry-blue text-telemetry-blue bg-telemetry-blue/10 font-semibold' : 'border-telemetry-border/40 text-telemetry-text-muted hover:text-telemetry-text-primary'}`}
        >
          Todos
        </button>
        {AUDIT_DOMAINS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => selectDomain(d)}
            className={`${DOMAIN_CHIP_BASE} ${domain === d ? 'border-telemetry-blue text-telemetry-blue bg-telemetry-blue/10 font-semibold' : 'border-telemetry-border/40 text-telemetry-text-muted hover:text-telemetry-text-primary'}`}
          >
            {d}
          </button>
        ))}
      </div>

      <AuditFilterBar filters={filters} showSearch onChange={setFilters} onApply={apply} onClear={clear} />
      {error && <div className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error rounded-lg text-sm">{error}</div>}

      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-telemetry-elevated/30 text-telemetry-text-muted border-b border-telemetry-border/20">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold">Data/Hora</th>
                <th className="text-left px-4 py-2.5 font-semibold">Ação</th>
                <th className="text-left px-4 py-2.5 font-semibold">Recurso</th>
                <th className="text-left px-4 py-2.5 font-semibold">Ator / Perfil</th>
                <th className="text-left px-4 py-2.5 font-semibold">Seq / Hash</th>
                <th className="text-right px-4 py-2.5 font-semibold">Meta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-telemetry-border/10">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-telemetry-elevated/20 align-top">
                  <td className="px-4 py-2.5 whitespace-nowrap text-xs text-telemetry-text-muted">{new Date(item.createdAt).toLocaleString('pt-BR')}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-telemetry-text-primary">{item.action}</td>
                  <td className="px-4 py-2.5 text-xs">{item.resourceType}{item.resourceId ? ` · ${formatShortHash(item.resourceId, 12)}` : ''}</td>
                  <td className="px-4 py-2.5 text-xs">{item.actorProfile ?? '—'}{item.actorUserId ? ` · ${formatShortHash(item.actorUserId, 10)}` : ''}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-telemetry-text-muted">#{item.chainSeq ?? '—'} · {formatShortHash(item.hash, 8)}</td>
                  <td className="px-4 py-2.5 text-right">
                    {Boolean(item.meta) ? (
                      <button type="button" onClick={() => setExpandedId(expandedId === item.id ? null : item.id)} className="text-xs text-telemetry-blue hover:underline">
                        {expandedId === item.id ? 'Ocultar' : 'Detalhes'}
                      </button>
                    ) : <span className="text-xs text-telemetry-text-muted">—</span>}
                    {expandedId === item.id && Boolean(item.meta) && (
                      <pre className="mt-2 text-left text-xs bg-telemetry-base p-2 rounded border border-telemetry-border/20 overflow-x-auto max-w-xs">{JSON.stringify(item.meta, null, 2)}</pre>
                    )}
                  </td>
                </tr>
              ))}
              {!loading && items.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-telemetry-text-muted">Nenhum evento encontrado.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {nextCursor && (
          <div className="p-3 border-t border-telemetry-border/20 text-center">
            <button type="button" disabled={loading} onClick={loadMore} className="px-4 py-1.5 text-sm rounded-lg border border-telemetry-border/30 hover:bg-telemetry-elevated">
              {loading ? 'Carregando...' : 'Carregar mais'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
