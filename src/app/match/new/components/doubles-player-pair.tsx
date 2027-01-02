'use client';

import type { Athlete } from '../types';
import type { SlotAffiliation } from '../slot-affiliation';
import { AthleteDropdown } from './AthleteDropdown';

interface PairSlotProps {
  label: string;
  /** Lista já filtrada pela afiliação deste slot. */
  athletes: Athlete[];
  selected: Athlete | null;
  isOpen: boolean;
  excluded: (Athlete | null)[];
  onToggle?: () => void;
  onSelect?: (a: Athlete | null) => void;
  onCreateNew?: () => void;
  affiliation?: SlotAffiliation;
  onAffiliationChange?: (v: SlotAffiliation) => void;
  canSelectOwn?: boolean;
  isParticular?: boolean;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  isLoading?: boolean;
}

export interface DoublesPlayerPairProps {
  accent: 'sky' | 'emerald';
  title: string;
  primary: PairSlotProps;
  partner: PairSlotProps;
}

const ACCENTS = {
  sky: {
    card: 'border border-telemetry-blue/25',
    header: 'border-telemetry-blue/20',
    text: 'text-telemetry-blue-light',
  },
  emerald: {
    card: 'border border-telemetry-volt/30',
    header: 'border-telemetry-volt/20',
    text: 'text-telemetry-volt',
  },
} as const;

export function DoublesPlayerPair({
  accent,
  title,
  primary,
  partner,
}: DoublesPlayerPairProps) {
  const style = ACCENTS[accent];

  const slot = (s: PairSlotProps) => (
      <AthleteDropdown
        label={s.label}
        athletes={s.athletes}
        selectedAthlete={s.selected}
        excludedAthletes={s.excluded}
        isOpen={s.isOpen}
        colorClass={accent}
        affiliation={s.affiliation}
        canSelectOwn={s.canSelectOwn}
        isParticular={s.isParticular}
        searchQuery={s.searchQuery}
        onSearchChange={s.onSearchChange}
        isLoading={s.isLoading}
        onAffiliationChange={s.onAffiliationChange}
        onToggle={s.onToggle ?? (() => {})}
        onSelect={s.onSelect ?? (() => {})}
        onCreateNew={s.onCreateNew ?? (() => {})}
      />
  );

  return (
    <div className={`bg-telemetry-elevated/40 rounded-xl ${style.card} p-3 space-y-3`}>
      <div className={`flex items-center gap-2 ${style.header} border-b pb-2`}>
        <span className={`text-xs font-bold ${style.text}`}>
          {title}
        </span>
      </div>
      {slot(primary)}
      {slot(partner)}
    </div>
  );
}
