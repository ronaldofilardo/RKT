'use client';

import { Tabs } from '@/components/ui/tabs';

export type GuardianTab = 'autorizacoes' | 'partidas' | 'avisos' | 'acessos' | 'financeiro' | 'meus-dados' | 'ajuda';

interface GuardianTabsNavProps {
  currentTab: GuardianTab;
  onSelectTab: (tab: GuardianTab) => void;
  matchesCount?: number;
  avisosCount?: number;
}

export function GuardianTabsNav({
  currentTab,
  onSelectTab,
  matchesCount,
  avisosCount,
}: GuardianTabsNavProps) {
  const tabs: Array<{ key: GuardianTab; label: string; badge?: number; dataTour: string }> = [
    { key: 'autorizacoes', label: 'Autorizações', dataTour: 'guardian-tab-autorizacoes' },
    { key: 'partidas', label: 'Partidas', badge: matchesCount, dataTour: 'guardian-tab-partidas' },
    { key: 'avisos', label: 'Avisos', badge: avisosCount, dataTour: 'guardian-tab-avisos' },
    { key: 'acessos', label: 'Acessos', dataTour: 'guardian-tab-acessos' },
    { key: 'financeiro', label: 'Financeiro', dataTour: 'guardian-tab-financeiro' },
    { key: 'meus-dados', label: 'Meus Dados', dataTour: 'guardian-tab-meus-dados' },
    { key: 'ajuda', label: 'Ajuda', dataTour: 'guardian-tab-ajuda' },
  ];

  return (
    <Tabs
      items={tabs}
      activeKey={currentTab}
      onChange={onSelectTab}
      ariaLabel="Seções do painel do responsável"
      dataTour="guardian-tabs"
    />
  );
}
