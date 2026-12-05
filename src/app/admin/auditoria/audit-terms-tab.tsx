'use client';

import { formatShortHash } from '@/core/audit/audit-catalog';
import { useAuditTerms } from './use-audit-terms';

const KIND_OPTIONS = ['TERMOS', 'PRIVACIDADE', 'RESPONSAVEL', 'TREINADOR_ECA'] as const;
const MODE_HEADERS = {
  acceptances: ['Data do Aceite', 'Documento / Versão', 'Usuário (ID)', 'Origem', 'Hash'],
  pending: ['Cadastro', 'Nome', 'E-mail', 'Role', 'ID'],
} as const;

/** Aba 4.3: Catálogo de versões de termos, aceites append-only e contas sem aceite vigente. */
export function AuditTermsTab({ onForbidden }: { onForbidden: () => void }) {
  const { mode, setMode, kind, setKind, versions, acceptances, pendingUsers, nextCursor, loading, error, loadMore } = useAuditTerms(onForbidden);
  const modeClass = (active: boolean) =>
    `px-3 py-1.5 text-xs font-medium rounded-lg border ${active ? 'border-telemetry-blue bg-telemetry-blue/10 text-telemetry-blue' : 'border-telemetry-border/30 text-telemetry-text-muted'}`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {versions.map((v) => (
          <div key={v.id} className="bg-telemetry-card border border-telemetry-border/20 rounded-lg p-3">
            <div className="text-xs font-semibold text-telemetry-blue-light">{v.kind} · {v.version}</div>
            <div className="text-xs font-mono text-telemetry-text-muted mt-1">SHA-256: {formatShortHash(v.contentHash, 12)}</div>
            <div className="text-sm font-bold text-telemetry-text-primary mt-2">{v._count.acceptances} aceites</div>
          </div>
        ))}
      </div>

      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-lg p-3 flex flex-wrap items-center gap-3">
        <div className="flex gap-2" role="group" aria-label="Modo de visualização de termos">
          <button type="button" onClick={() => setMode('acceptances')} className={modeClass(mode === 'acceptances')}>Aceites registrados</button>
          <button type="button" onClick={() => setMode('pending')} className={modeClass(mode === 'pending')}>Sem aceite vigente</button>
        </div>
        <label htmlFor="terms-kind-select" className="text-xs text-telemetry-text-muted ml-auto">Documento:</label>
        <select
          id="terms-kind-select"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          className="bg-telemetry-base border border-telemetry-border/30 rounded-lg px-2.5 py-1.5 text-xs text-telemetry-text-primary"
        >
          {KIND_OPTIONS.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
      </div>

      {error && <div className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error rounded-lg text-sm">{error}</div>}

      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-telemetry-elevated/30 text-telemetry-text-muted border-b border-telemetry-border/20">
              <tr>{MODE_HEADERS[mode].map((h) => <th key={h} className="text-left px-4 py-2.5 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-telemetry-border/10">
              {mode === 'acceptances' && acceptances.map((a) => (
                <tr key={a.id} className="hover:bg-telemetry-elevated/20">
                  <td className="px-4 py-2.5 text-xs text-telemetry-text-muted">{new Date(a.acceptedAt).toLocaleString('pt-BR')}</td>
                  <td className="px-4 py-2.5 text-xs font-semibold">{a.termsVersion.kind} · {a.termsVersion.version}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{formatShortHash(a.userId, 12)}</td>
                  <td className="px-4 py-2.5 text-xs">{a.origin}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-telemetry-text-muted">{formatShortHash(a.contentHash, 10)}</td>
                </tr>
              ))}
              {mode === 'pending' && pendingUsers.map((u) => (
                <tr key={u.id} className="hover:bg-telemetry-elevated/20">
                  <td className="px-4 py-2.5 text-xs text-telemetry-text-muted">{new Date(u.createdAt).toLocaleDateString('pt-BR')}</td>
                  <td className="px-4 py-2.5 text-xs font-medium">{u.name}</td>
                  <td className="px-4 py-2.5 text-xs text-telemetry-text-muted">{u.email}</td>
                  <td className="px-4 py-2.5 text-xs">{u.role}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-telemetry-text-muted">{formatShortHash(u.id, 12)}</td>
                </tr>
              ))}
              {!loading && (mode === 'acceptances' ? acceptances.length === 0 : pendingUsers.length === 0) && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-telemetry-text-muted">Nenhum registro encontrado.</td></tr>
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
