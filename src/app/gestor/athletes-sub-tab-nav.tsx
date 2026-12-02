'use client';

import type { AthletesSubTab } from './types';

interface AthletesSubTabNavProps {
  subTab: AthletesSubTab;
  onSubTabChange: (tab: AthletesSubTab) => void;
  clubCount: number;
  generalCount: number;
  requestsCount?: number;
}

/** Sub-navegação interna da aba Atletas no painel do Gestor. */
export function AthletesSubTabNav({
  subTab,
  onSubTabChange,
  clubCount,
  generalCount,
  requestsCount = 0,
}: AthletesSubTabNavProps) {
  const tabs: Array<{ key: AthletesSubTab; label: string; count: number }> = [
    { key: 'meus-atletas', label: 'Meus atletas', count: clubCount },
    { key: 'geral', label: 'Geral', count: generalCount },
  ];
  if (requestsCount > 0) {
    tabs.push({ key: 'solicitacoes', label: 'Solicitações', count: requestsCount });
  }

  return (
    <div className="flex gap-1 mb-6 border-b border-telemetry-border/20 pb-0 overflow-x-auto">
      {tabs.map((t) => {
        const isActive = subTab === t.key;
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onSubTabChange(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors -mb-px flex items-center gap-1.5 ${
              isActive
                ? 'border-telemetry-blue-light text-white font-semibold'
                : 'border-transparent text-telemetry-text-muted hover:text-telemetry-text-primary'
            }`}
          >
            {t.label}
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-telemetry-border/10 text-telemetry-text-muted font-bold">
              {t.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
