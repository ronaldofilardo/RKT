'use client';
import { AthleteDropdown } from './AthleteDropdown';
import { DoublesPlayerPair } from './doubles-player-pair';
import { MatchTypeToggle } from './match-type-toggle';
import { filterAthletesForSlot, type SlotAffiliation, type SlotId } from '../slot-affiliation';
import type { PlayerSelectionProps } from './player-selection.types';
export type { PlayerSelectionProps } from './player-selection.types';

export function PlayerSelection({
  matchType = 'SINGLES', onMatchTypeChange, athletes, selectedP1, selectedP2,
  selectedP1Partner = null, selectedP2Partner = null,
  player1DropdownOpen, player2DropdownOpen,
  player1PartnerDropdownOpen = false, player2PartnerDropdownOpen = false,
  onToggleP1, onToggleP2, onToggleP1Partner, onToggleP2Partner,
  onSelectP1, onSelectP2, onSelectP1Partner, onSelectP2Partner,
  onCreateNewP1, onCreateNewP2, onCreateNewP1Partner, onCreateNewP2Partner,
  slotAffiliation, setSlotAffiliation, ctId = null, isParticular = false, followedPlayerIds = [],
  poolAthletes, poolSearch, onPoolSearchChange, poolLoading,
}: PlayerSelectionProps & { isParticular?: boolean; followedPlayerIds?: readonly string[] }) {
  const isDoubles = matchType === 'DOUBLES';
  const effectiveCtId = isParticular ? null : (ctId || null);
  const followedSet = new Set(followedPlayerIds);
  // Cada slot tem sua própria afiliação: filtra a lista e decide vinculo de novos atletas.
  const binding = (slot: SlotId) => {
    const affiliation = slotAffiliation?.[slot] ?? 'NOT_OWN';
    const usePool = affiliation === 'NOT_OWN' && poolAthletes !== undefined;
    const poolFiltered = usePool && followedSet.size > 0
      ? poolAthletes.filter((a) => !followedSet.has(a.id))
      : poolAthletes;
    return {
      athletes: usePool ? (poolFiltered ?? []) : filterAthletesForSlot(athletes, affiliation, effectiveCtId, followedPlayerIds),
      affiliation, canSelectOwn: !!effectiveCtId || isParticular, isParticular,
      onAffiliationChange: setSlotAffiliation ? (v: SlotAffiliation) => setSlotAffiliation(slot, v) : undefined,
      ...(usePool ? { searchQuery: poolSearch, onSearchChange: onPoolSearchChange, isLoading: poolLoading } : {}),
    };
  };
  return (
    <section className="bg-telemetry-card rounded-xl border border-telemetry-border/10 p-4">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-telemetry-border/5 pb-3">
          <h2 className="text-base font-semibold text-telemetry-text-primary">MODALIDADE & JOGADORES *</h2>
          <MatchTypeToggle isDoubles={isDoubles} onMatchTypeChange={onMatchTypeChange} />
        </div>
        {!isDoubles ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <AthleteDropdown {...binding('p1')} label="Jogador 1" selectedAthlete={selectedP1}
              excludedAthlete={selectedP2} isOpen={player1DropdownOpen} colorClass="sky"
              onToggle={onToggleP1} onSelect={onSelectP1} onCreateNew={onCreateNewP1} />
            <AthleteDropdown {...binding('p2')} label="Jogador 2" selectedAthlete={selectedP2}
              excludedAthlete={selectedP1} isOpen={player2DropdownOpen} colorClass="emerald"
              onToggle={onToggleP2} onSelect={onSelectP2} onCreateNew={onCreateNewP2} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DoublesPlayerPair accent="sky" title="Dupla 1 (Lado A)"
              primary={{
                ...binding('p1'), label: 'Jogador 1', selected: selectedP1, isOpen: player1DropdownOpen,
                excluded: [selectedP2, selectedP1Partner, selectedP2Partner],
                onToggle: onToggleP1, onSelect: onSelectP1, onCreateNew: onCreateNewP1,
              }}
              partner={{
                ...binding('p1Partner'), label: 'Parceiro 1', selected: selectedP1Partner, isOpen: player1PartnerDropdownOpen,
                excluded: [selectedP1, selectedP2, selectedP2Partner],
                onToggle: onToggleP1Partner, onSelect: onSelectP1Partner, onCreateNew: onCreateNewP1Partner,
              }}
            />
            <DoublesPlayerPair accent="emerald" title="Dupla 2 (Lado B)"
              primary={{
                ...binding('p2'), label: 'Jogador 2', selected: selectedP2, isOpen: player2DropdownOpen,
                excluded: [selectedP1, selectedP1Partner, selectedP2Partner],
                onToggle: onToggleP2, onSelect: onSelectP2, onCreateNew: onCreateNewP2,
              }}
              partner={{
                ...binding('p2Partner'), label: 'Parceiro 2', selected: selectedP2Partner, isOpen: player2PartnerDropdownOpen,
                excluded: [selectedP1, selectedP2, selectedP1Partner],
                onToggle: onToggleP2Partner, onSelect: onSelectP2Partner, onCreateNew: onCreateNewP2Partner,
              }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
