'use client';

import { Tabs } from '@/components/ui/tabs';
import type { GestorTab } from './types';

interface TabNavProps {
  tab: GestorTab;
  onTabChange: (tab: GestorTab) => void;
}

const GESTOR_TABS: ReadonlyArray<{ key: GestorTab; label: string; dataTour: string }> = [
  { key: 'coaches', label: 'Treinadores', dataTour: 'gestor-tab-coaches' },
  { key: 'athletes', label: 'Atletas', dataTour: 'gestor-tab-athletes' },
  { key: 'matches', label: 'Partidas', dataTour: 'gestor-tab-matches' },
  { key: 'club', label: 'Clube', dataTour: 'gestor-tab-club' },
  { key: 'help', label: 'Ajuda', dataTour: 'gestor-tab-help' },
];

export function TabNav({
  tab,
  onTabChange,
}: TabNavProps) {
  return (
    <Tabs
      items={GESTOR_TABS}
      activeKey={tab}
      onChange={onTabChange}
      ariaLabel="Seções do painel do gestor"
      dataTour="gestor-tabs"
      className="mb-4"
    />
  );
}
