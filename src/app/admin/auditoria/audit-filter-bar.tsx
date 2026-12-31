'use client';

export interface AuditFilterState {
  from: string;
  to: string;
  profile: string;
  ctId: string;
  q: string;
}

export const EMPTY_AUDIT_FILTERS: AuditFilterState = { from: '', to: '', profile: '', ctId: '', q: '' };

export function buildAuditParams(entries: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  Object.entries(entries).forEach(([key, val]) => {
    if (val && val.trim() !== '') params.set(key, val.trim());
  });
  return params.toString();
}

interface AuditFilterBarProps {
  filters: AuditFilterState;
  showSearch?: boolean;
  onChange: (next: AuditFilterState) => void;
  onApply: () => void;
  onClear: () => void;
}

const INPUT_CLASS =
  'w-full bg-telemetry-base border border-telemetry-border/30 rounded-lg px-2.5 py-1.5 text-sm text-telemetry-text-primary';

/** Barra de filtros compartilhada entre as abas da Central de Auditoria. */
export function AuditFilterBar({ filters, showSearch = false, onChange, onApply, onClear }: AuditFilterBarProps) {
  const setField = (key: keyof AuditFilterState, value: string) => onChange({ ...filters, [key]: value });
  return (
    <form
      method="post"
      onSubmit={(e) => { e.preventDefault(); onApply(); }}
      className="bg-telemetry-card border border-telemetry-border/20 rounded-lg p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
    >
      <div>
        <label htmlFor="audit-from" className="block text-xs text-telemetry-text-muted mb-1">De</label>
        <input id="audit-from" type="date" value={filters.from} onChange={(e) => setField('from', e.target.value)} className={INPUT_CLASS} />
      </div>
      <div>
        <label htmlFor="audit-to" className="block text-xs text-telemetry-text-muted mb-1">Até</label>
        <input id="audit-to" type="date" value={filters.to} onChange={(e) => setField('to', e.target.value)} className={INPUT_CLASS} />
      </div>
      <div>
        <label htmlFor="audit-profile" className="block text-xs text-telemetry-text-muted mb-1">Perfil</label>
        <select id="audit-profile" value={filters.profile} onChange={(e) => setField('profile', e.target.value)} className={INPUT_CLASS}>
          <option value="">Todos</option>
          <option value="ADMIN">ADMIN</option>
          <option value="SUPORTE">SUPORTE</option>
          <option value="GESTOR">GESTOR</option>
          <option value="TREINADOR">TREINADOR</option>
          <option value="ATLETA">ATLETA</option>
          <option value="RESPONSAVEL">RESPONSAVEL</option>
        </select>
      </div>
      <div>
        <label htmlFor="audit-ct" className="block text-xs text-telemetry-text-muted mb-1">Clube / Academia (ID)</label>
        <input id="audit-ct" type="text" placeholder="Opcional" value={filters.ctId} onChange={(e) => setField('ctId', e.target.value)} className={INPUT_CLASS} />
      </div>
      {showSearch && (
        <div>
          <label htmlFor="audit-q" className="block text-xs text-telemetry-text-muted mb-1">Busca</label>
          <input id="audit-q" type="text" placeholder="Ação, recurso ou ator" value={filters.q} onChange={(e) => setField('q', e.target.value)} className={INPUT_CLASS} />
        </div>
      )}
      <div className="flex gap-2">
        <button type="submit" className="px-3 py-1.5 rounded-lg bg-telemetry-blue text-white text-sm font-medium hover:bg-telemetry-blue/90">
          Aplicar
        </button>
        <button type="button" onClick={onClear} className="px-3 py-1.5 rounded-lg border border-telemetry-border/30 text-sm text-telemetry-text-muted hover:text-telemetry-text-primary">
          Limpar
        </button>
      </div>
    </form>
  );
}
