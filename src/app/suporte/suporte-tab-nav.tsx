'use client';

import { Tabs } from '@/components/ui/tabs';
import type { SuporteTab } from './types';

interface SuporteTabNavProps {
  tab: SuporteTab;
  onTabChange: (tab: SuporteTab) => void;
  clubesBadge?: number;
  senhasBadge?: number;
}

export function SuporteTabNav({ tab, onTabChange, clubesBadge = 0, senhasBadge = 0 }: SuporteTabNavProps) {
  const tabs: Array<{ key: SuporteTab; label: string; badge: number }> = [
    { key: 'clubes', label: 'Academias', badge: clubesBadge },
    { key: 'gestores', label: 'Gestores', badge: 0 },
    { key: 'avulsos', label: 'Independentes & Avulsos', badge: 0 },
    { key: 'financeiro', label: 'Financeiro', badge: 0 },
    { key: 'encerramentos', label: 'Encerramentos', badge: 0 },
    { key: 'senhas', label: 'Pedidos de Senha', badge: senhasBadge },
  ];

  return (
    <Tabs
      items={tabs}
      activeKey={tab}
      onChange={onTabChange}
      ariaLabel="Seções do painel de suporte"
      className="mb-4"
    />
  );
}
