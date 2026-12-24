'use client';

import type { ClubSubTab } from './types';

interface ClubSubTabNavProps {
  subTab: ClubSubTab;
  onSubTabChange: (tab: ClubSubTab) => void;
}

const SUB_TABS: Array<{ key: ClubSubTab; label: string }> = [
  { key: 'dados',        label: 'Dados do Clube' },
  { key: 'meus-dados',   label: 'Meus Dados' },
  { key: 'financeiro',   label: 'Financeiro' },
  { key: 'autorizacoes', label: 'Autorizações' },
];

/** Sub-navegação interna da aba Clube no painel do Gestor. */
export function ClubSubTabNav({ subTab, onSubTabChange }: ClubSubTabNavProps) {
  return (
    <div className="flex gap-1 mb-6 border-b border-telemetry-border/20 pb-0 overflow-x-auto overflow-y-hidden [scrollbar-width:none]">
      {SUB_TABS.map((t) => {
        const isActive = subTab === t.key;
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onSubTabChange(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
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
