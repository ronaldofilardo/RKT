'use client';

import { Tabs, type TabItem } from '@/components/ui/tabs';

export type AdminTab = 'users' | 'operational' | 'clubs' | 'audit';

interface AdminTabNavProps {
  tab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
}

const ADMIN_TABS: ReadonlyArray<TabItem<AdminTab>> = [
  { key: 'users', label: 'Usuários' },
  { key: 'operational', label: 'Operacionais' },
  { key: 'clubs', label: 'Clubes e Academias' },
  { key: 'audit', label: 'Auditoria' },
];

/** Navegação por abas do painel Admin. */
export function AdminTabNav({ tab, onTabChange }: AdminTabNavProps) {
  return (
    <Tabs
      items={ADMIN_TABS}
      activeKey={tab}
      onChange={onTabChange}
      ariaLabel="Seções administrativas"
      className="mb-6"
    />
  );
}
