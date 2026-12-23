'use client';

import type { GestorTab } from './types';

interface TabNavProps {
  tab: GestorTab;
  onTabChange: (tab: GestorTab) => void;
}

export function TabNav({
  tab,
  onTabChange,
}: TabNavProps) {
  const tabs: Array<{ key: GestorTab; label: string }> = [
    { key: 'coaches', label: 'Treinadores' },
    { key: 'athletes', label: 'Atletas' },
    { key: 'matches', label: 'Partidas' },
    { key: 'club', label: 'Clube' },
    { key: 'help', label: 'Ajuda' },
  ];

  return (
    <div data-tour="gestor-tabs" className="flex gap-2 mb-4 border-b border-telemetry-border/20 pb-2 overflow-x-auto">
      {tabs.map((t) => {
        const isActive = tab === t.key;
        return (
          <button
            key={t.key}
            data-tour={`gestor-tab-${t.key}`}
            onClick={() => onTabChange(t.key)}
            className={`px-3 py-2 text-sm font-medium border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors ${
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
