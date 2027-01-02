import { Tabs, type TabItem } from '@/components/ui/tabs';
import type { MatchSubTab } from './club-matches-table';

interface SubTabsProps {
  subTab: MatchSubTab;
  onSubTabChange: (tab: MatchSubTab) => void;
}

const ITEMS: ReadonlyArray<TabItem<MatchSubTab>> = [
  { key: 'my_club', label: 'Meu clube' },
  { key: 'others', label: 'Outros' },
];

export function ClubMatchesSubTabs({
  subTab,
  onSubTabChange,
}: SubTabsProps) {
  return (
    <Tabs
      items={ITEMS}
      activeKey={subTab}
      onChange={onSubTabChange}
      ariaLabel="Origem das partidas"
    />
  );
}
