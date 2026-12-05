'use client';

import type { SuporteTab } from './types';

interface SuporteTabNavProps {
  tab: SuporteTab;
  onTabChange: (tab: SuporteTab) => void;
  clubesBadge?: number;
}

export function SuporteTabNav({ tab, onTabChange, clubesBadge = 0 }: SuporteTabNavProps) {
  const tabs: Array<{ key: SuporteTab; label: string }> = [
    { key: 'clubes', label: 'Academias' },
    { key: 'gestores', label: 'Gestores' },
    { key: 'avulsos', label: 'Contas Avulsas' },
    { key: 'financeiro', label: 'Financeiro' },
    { key: 'encerramentos', label: 'Encerramentos' },
  ];

  return (
    <div className="flex gap-2 mb-4 border-b border-telemetry-border/20 pb-2 overflow-x-auto">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onTabChange(t.key)}
          className={`px-3 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
            tab === t.key
              ? 'border-telemetry-blue-light text-white font-semibold'
              : 'border-transparent text-telemetry-text-muted hover:text-telemetry-text-primary'
          }`}
        >
          {t.label}
          {t.key === 'clubes' && clubesBadge > 0 && (
            <span className="ml-1.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-telemetry-error text-white text-[10px] font-bold tabular-nums">
              {clubesBadge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
