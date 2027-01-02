import { Tabs, type TabItem } from '@/components/ui/tabs';
import type { SetBreakdown } from '@/core/report/compute-stats';
import type { SetLensSelection } from './set-lens-all-match.logic';

// ---------------------------------------------------------------------------
// Tabs de navegação por set (Set Lens) — sem exibir placar no seletor
// ---------------------------------------------------------------------------
export function SetLensTabs({
  sets,
  selectedSet,
  showAllTab,
  onSelect,
}: {
  sets: SetBreakdown[];
  selectedSet: SetLensSelection;
  showAllTab: boolean;
  onSelect: (selection: SetLensSelection) => void;
}) {
  const items: TabItem<string>[] = [
    ...(showAllTab ? [{ key: 'ALL', label: 'Jogo Todo' }] : []),
    ...sets.map((s) => ({
      key: String(s.setNumber),
      label: s.isMatchTiebreak ? 'MTB' : `Set ${s.setNumber}`,
    })),
  ];

  return (
    <Tabs
      variant="vertical-lg"
      items={items}
      activeKey={String(selectedSet)}
      onChange={(k) => onSelect(k === 'ALL' ? 'ALL' : Number(k))}
      ariaLabel="Navegação de sets"
    />
  );
}
