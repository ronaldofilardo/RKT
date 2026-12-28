import type { MatchSubTab } from './club-matches-table';

interface SubTabsProps {
  subTab: MatchSubTab;
  onSubTabChange: (tab: MatchSubTab) => void;
}

export function ClubMatchesSubTabs({
  subTab,
  onSubTabChange,
}: SubTabsProps) {
  return (
    <div className="flex items-center justify-between flex-wrap gap-3">
      <div
        role="tablist"
        aria-label="Origem das partidas"
        className="inline-flex p-1 bg-telemetry-elevated/70 border border-telemetry-border/30 rounded-xl gap-1"
      >
        <button
          type="button"
          role="tab"
          id="subtab-my-club"
          aria-selected={subTab === 'my_club'}
          aria-controls="subtab-panel-my-club"
          onClick={() => onSubTabChange('my_club')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
            subTab === 'my_club'
              ? 'bg-telemetry-card text-telemetry-text-primary shadow-sm border border-telemetry-blue-light/40'
              : 'text-telemetry-text-muted hover:text-telemetry-text-primary'
          }`}
        >
          <span>Meu clube</span>
        </button>
        <button
          type="button"
          role="tab"
          id="subtab-others"
          aria-selected={subTab === 'others'}
          aria-controls="subtab-panel-others"
          onClick={() => onSubTabChange('others')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
            subTab === 'others'
              ? 'bg-telemetry-card text-telemetry-text-primary shadow-sm border border-telemetry-blue-light/40'
              : 'text-telemetry-text-muted hover:text-telemetry-text-primary'
          }`}
        >
          <span>Outros</span>
        </button>
      </div>
    </div>
  );
}
