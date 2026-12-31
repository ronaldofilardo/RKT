'use client';

import type { Athlete } from '../types';
import { AvulsoBadge } from '@/components/athlete/avulso-badge';

interface AthleteDropdownGroupsProps {
  filtered: Athlete[];
  selectedAthlete: Athlete | null;
  affiliation?: 'OWN' | 'NOT_OWN';
  bgHover: string;
  bgSelected: string;
  onSelect: (athlete: Athlete) => void;
}

function GroupHeader({ title }: { title: string }) {
  return (
    <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-telemetry-text-muted bg-telemetry-elevated/60">
      {title}
    </div>
  );
}

function OptionList({
  items,
  selectedId,
  affiliation,
  bgHover,
  bgSelected,
  onSelect,
}: {
  items: Athlete[];
  selectedId?: string;
  affiliation?: 'OWN' | 'NOT_OWN';
  bgHover: string;
  bgSelected: string;
  onSelect: (athlete: Athlete) => void;
}) {
  return (
    <>
      {items.map((a) => (
        <button
          key={a.id}
          type="button"
          onClick={() => onSelect(a)}
          className={`w-full px-3 py-2 text-left ${bgHover} flex items-center justify-between ${selectedId === a.id ? bgSelected : ''}`}
        >
          <div className="min-w-0">
            <span className="font-medium text-telemetry-text-primary">{a.name}</span>
            {a.nickname && a.name !== `@${a.nickname}` && <span className="ml-1 text-xs text-telemetry-volt">@{a.nickname}</span>}
            {a.isCreatorAvulso && <AvulsoBadge className="ml-1.5" />}
            {affiliation !== 'OWN' && !a.isCreatorAvulso && (
              <p className="text-xs text-telemetry-text-muted truncate">{a.originLabel || a.club || 'Independente'}</p>
            )}
          </div>
          {a.ranking && (
            <span className="text-xs text-telemetry-text-muted bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
              #{a.ranking}
            </span>
          )}
        </button>
      ))}
    </>
  );
}

export function AthleteDropdownGroups({
  filtered, selectedAthlete, affiliation, bgHover, bgSelected, onSelect,
}: AthleteDropdownGroupsProps) {
  if (filtered.length === 0) {
    return <div className="px-3 py-2 text-telemetry-text-muted/50 text-sm">Nenhum atleta</div>;
  }
  const selfList = filtered.filter((a) => a.isSelfPlayer);
  const avulsoList = filtered.filter((a) => a.isCreatorAvulso);
  const othersList = filtered.filter((a) => !a.isSelfPlayer && !a.isCreatorAvulso);
  const showSections = affiliation !== 'OWN' && (selfList.length > 0 || avulsoList.length > 0);
  const common = { selectedId: selectedAthlete?.id, affiliation, bgHover, bgSelected, onSelect };

  if (!showSections) return <OptionList items={filtered} {...common} />;
  return (
    <>
      {selfList.length > 0 && <><GroupHeader title="Seu perfil" /><OptionList items={selfList} {...common} /></>}
      {avulsoList.length > 0 && <><GroupHeader title="Meus Atletas Avulsos" /><OptionList items={avulsoList} {...common} /></>}
      {othersList.length > 0 && <><GroupHeader title="Pool Público" /><OptionList items={othersList} {...common} /></>}
    </>
  );
}
