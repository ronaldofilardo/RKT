'use client';

import type { AthletesSubTab } from './types';

interface AthletesSubTabNavProps {
  subTab: AthletesSubTab;
  onSubTabChange: (tab: AthletesSubTab) => void;
  requestsCount?: number;
}

/** Sub-navegação interna da aba Atletas no painel do Gestor. */
export function AthletesSubTabNav({
  subTab,
  onSubTabChange,
  requestsCount = 0,
}: AthletesSubTabNavProps) {
  const tabs: Array<{ key: AthletesSubTab; label: string }> = [
    { key: 'meus-atletas', label: 'Meus atletas' },
    { key: 'avulsos', label: 'Avulsos' },
    { key: 'geral', label: 'Geral' },
    { key: 'solicitacoes', label: requestsCount > 0 ? `Solicitações (${requestsCount})` : 'Solicitações' },
  ];

  return (
    <div className="flex gap-1 mb-6 border-b border-telemetry-border/20 pb-0 overflow-x-auto overflow-y-hidden [scrollbar-width:none]">
      {tabs.map((t) => {
        const isActive = subTab === t.key;
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onSubTabChange(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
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
