'use client';

export type AdminUserStatusFilter = 'ALL' | 'BLOCKED_CLUB' | 'PERSONAL_KEPT' | 'PAST_DUE' | 'EXEMPT' | 'INACTIVE';

interface AdminUsersFiltersProps {
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: AdminUserStatusFilter;
  onStatusFilterChange: (v: AdminUserStatusFilter) => void;
  profileFilter: string;
  onProfileFilterChange: (v: string) => void;
  profiles: string[];
}

const STATUS_BUTTONS: Array<{ id: AdminUserStatusFilter; label: string }> = [
  { id: 'ALL', label: 'Todos' },
  { id: 'BLOCKED_CLUB', label: 'Bloqueados (Clube)' },
  { id: 'PERSONAL_KEPT', label: 'Clube/Trein. Encerrado' },
  { id: 'PAST_DUE', label: 'Inadimplentes' },
  { id: 'INACTIVE', label: 'Desativados' },
  { id: 'EXEMPT', label: 'Isentos' },
];

export function AdminUsersFilters({
  search, onSearchChange, statusFilter, onStatusFilterChange,
  profileFilter, onProfileFilterChange, profiles,
}: AdminUsersFiltersProps) {
  return (
    <div className="flex flex-col lg:flex-row gap-3 justify-between bg-telemetry-card p-3 rounded-lg border border-telemetry-border/20 mb-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar nome, e-mail, CPF ou clube..."
          className="w-full sm:w-72 bg-telemetry-elevated border border-telemetry-border/20 rounded-md px-3 py-1.5 text-xs text-telemetry-text-primary placeholder-telemetry-text-muted"
        />
        <select
          aria-label="Filtrar por perfil"
          value={profileFilter}
          onChange={(e) => onProfileFilterChange(e.target.value)}
          className="bg-telemetry-elevated border border-telemetry-border/20 rounded-md px-2.5 py-1.5 text-xs text-telemetry-text-primary"
        >
          <option value="ALL">Todos os perfis</option>
          {profiles.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {STATUS_BUTTONS.map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => onStatusFilterChange(btn.id)}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              statusFilter === btn.id
                ? 'bg-telemetry-blue text-white'
                : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}
