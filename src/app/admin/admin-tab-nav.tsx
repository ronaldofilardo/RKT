'use client';

export type AdminTab = 'users' | 'operational' | 'clubs' | 'audit';

interface AdminTabNavProps {
  tab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
}

const ADMIN_TABS: Array<{ key: AdminTab; label: string }> = [
  { key: 'users', label: 'Usuários' },
  { key: 'operational', label: 'Operacionais' },
  { key: 'clubs', label: 'Clubes e Academias' },
  { key: 'audit', label: 'Auditoria' },
];

/** Navegação por abas do painel Admin. */
export function AdminTabNav({ tab, onTabChange }: AdminTabNavProps) {
  return (
    <div role="tablist" aria-label="Seções administrativas" className="flex gap-2 mb-6 border-b border-telemetry-border/20 pb-2 overflow-x-auto">
      {ADMIN_TABS.map((t) => {
        const isActive = tab === t.key;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onTabChange(t.key)}
            className={`px-3 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
              isActive
                ? 'border-telemetry-blue-light text-telemetry-text-primary font-semibold'
                : 'border-transparent text-telemetry-text-muted hover:text-telemetry-text-primary'
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
