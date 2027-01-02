import React from 'react';
import { Tabs, type TabItem } from '@/components/ui/tabs';

export type AthleteEditTab = 'pessoais' | 'tecnicos';

interface AthleteEditTabsProps {
  activeTab: AthleteEditTab;
  onTabChange: (tab: AthleteEditTab) => void;
}

const ITEMS: ReadonlyArray<TabItem<AthleteEditTab>> = [
  { key: 'pessoais', label: '1. Dados Pessoais' },
  { key: 'tecnicos', label: '2. Dados Técnicos' },
];

export function AthleteEditTabs({ activeTab, onTabChange }: AthleteEditTabsProps) {
  return (
    <div className="bg-telemetry-elevated px-4 pt-1">
      <Tabs
        items={ITEMS}
        activeKey={activeTab}
        onChange={onTabChange}
        ariaLabel="Abas de edição de atleta"
      />
    </div>
  );
}

