'use client';

import { Tabs, type TabItem } from '@/components/ui/tabs';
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
  const tabs: ReadonlyArray<TabItem<'politica' | 'familia'>> = [
    { key: 'politica', label: 'Política & Histórico' },
    { key: 'familia', label: `Família & Menores (${familyCount})` },
  ];

  return (
    <>
      {hasFamilyTab && <Tabs items={tabs} activeKey={activeTab} onChange={onTabChange} ariaLabel="Seções da política" />}
      {activeTab === 'familia' && familyLinks ? (
        <ExemptionDrawerFamilyTab familyLinks={familyLinks} />
      ) : (
        <>
          <ExemptionDetailsActiveSummary data={data} />
          <section className="space-y-2.5">
            <h4 className="text-xs font-semibold text-telemetry-text-muted">Histórico de Isenções ({history.length})</h4>
            <ExemptionHistoryList items={history} />
          </section>
        </>
      )}
    </>
  );
}
