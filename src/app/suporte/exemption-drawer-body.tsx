'use client';

import type { ExemptionTargetType } from '@/core/billing/exemption-policy.types';
import type { TargetExemptionsResponse } from './exemptions.api';
import { ExemptionHistoryList } from './exemption-history-list';
import { ExemptionDetailsActiveSummary } from './exemption-details-active-summary';
import { ExemptionDrawerFamilyTab } from './exemption-drawer-family-tab';

interface ExemptionDrawerBodyProps {
  targetType: ExemptionTargetType;
  loading: boolean;
  error: string | null;
  data: TargetExemptionsResponse | null;
  activeTab: 'politica' | 'familia';
  onTabChange: (tab: 'politica' | 'familia') => void;
}

export function ExemptionDrawerBody({
  targetType, loading, error, data, activeTab, onTabChange,
}: ExemptionDrawerBodyProps) {
  if (loading) return <p className="text-xs text-telemetry-text-muted">Carregando política de isenção...</p>;
  if (error) return <div role="alert" className="p-3 rounded-lg bg-telemetry-error/10 border border-telemetry-error/30 text-xs text-telemetry-error">{error}</div>;
  if (!data) return null;

  const history = data.history ?? [];
  const familyLinks = data.familyLinks ?? null;
  const familyCount = (familyLinks?.dependents.length ?? 0) + (familyLinks?.holder ? 1 : 0);
  const hasFamilyTab = targetType === 'USER' && familyCount > 0;

  return (
    <>
      {hasFamilyTab && (
        <div className="flex gap-2 border-b border-telemetry-border/20 pb-2" role="tablist" aria-label="Seções da política">
          <button type="button" role="tab" aria-selected={activeTab === 'politica'} onClick={() => onTabChange('politica')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${activeTab === 'politica' ? 'bg-telemetry-blue text-white' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'}`}>Política & Histórico</button>
          <button type="button" role="tab" aria-selected={activeTab === 'familia'} onClick={() => onTabChange('familia')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${activeTab === 'familia' ? 'bg-telemetry-blue text-white' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'}`}>Família & Menores ({familyCount})</button>
        </div>
      )}
      {activeTab === 'familia' && familyLinks ? (
        <ExemptionDrawerFamilyTab familyLinks={familyLinks} />
      ) : (
        <>
          <ExemptionDetailsActiveSummary data={data} />
          <section className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-telemetry-text-muted">Histórico de Isenções ({history.length})</h4>
            <ExemptionHistoryList items={history} />
          </section>
        </>
      )}
    </>
  );
}
