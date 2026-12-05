'use client';

import { formatShortHash } from '@/core/audit/audit-catalog';
import { AuditFilterBar } from './audit-filter-bar';
import { useAuditAccess } from './use-audit-access';

const SUMMARY_EVENTS = ['LOGIN_OK', 'LOGIN_FAIL', 'LOGOUT', 'SESSION_REVOKED', 'PASSWORD_CHANGED', 'TEMP_PASSWORD_ISSUED'] as const;

/** Aba 4.2: Acessos e Sessões com resumo quantitativo e filtro por tipo de evento. */
export function AuditAccessTab({ onForbidden }: { onForbidden: () => void }) {
  const { filters, setFilters, eventType, selectEvent, items, summary, nextCursor, loading, error, apply, clear, loadMore } = useAuditAccess(onForbidden);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {SUMMARY_EVENTS.map((ev) => {
          const active = eventType === ev;
          return (
            <button
              key={ev}
              type="button"
              onClick={() => selectEvent(active ? '' : ev)}
              className={`text-left p-3 rounded-lg border transition-colors ${active ? 'border-telemetry-blue bg-telemetry-blue/10' : 'border-telemetry-border/20 bg-telemetry-card hover:bg-telemetry-elevated/30'}`}
            >
              <div className="text-xs text-telemetry-text-muted truncate">{ev}</div>
              <div className="text-lg font-bold text-telemetry-text-primary mt-1">{summary[ev] ?? 0}</div>
            </button>
          );
        })}
      </div>

      <AuditFilterBar filters={filters} showSearch onChange={setFilters} onApply={apply} onClear={clear} />
      {error && <div className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error rounded-lg text-sm">{error}</div>}

      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm">
            <thead className="bg-telemetry-elevated/30 text-telemetry-text-muted border-b border-telemetry-border/20">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold">Data/Hora</th>
                <th className="text-left px-4 py-2.5 font-semibold">Evento</th>
                <th className="text-left px-4 py-2.5 font-semibold">Usuário</th>
                <th className="text-left px-4 py-2.5 font-semibold">Perfil</th>
                <th className="text-left px-4 py-2.5 font-semibold">Motivo / Método</th>
                <th className="text-left px-4 py-2.5 font-semibold">IP Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-telemetry-border/10">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-telemetry-elevated/20">
                  <td className="px-4 py-2.5 whitespace-nowrap text-xs text-telemetry-text-muted">{new Date(item.createdAt).toLocaleString('pt-BR')}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-telemetry-text-primary">{item.event}</td>
                  <td className="px-4 py-2.5 text-xs">{formatShortHash(item.userId, 12)}</td>
                  <td className="px-4 py-2.5 text-xs">{item.profile ?? '—'}</td>
                  <td className="px-4 py-2.5 text-xs text-telemetry-text-muted">{item.reason ?? item.method ?? '—'}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-telemetry-text-muted">{formatShortHash(item.ipHash, 12)}</td>
                </tr>
              ))}
              {!loading && items.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-telemetry-text-muted">Nenhum acesso registrado para o filtro.</td></tr>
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
