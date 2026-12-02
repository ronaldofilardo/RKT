'use client';

import { useState } from 'react';
import type { AthleteItem, AthletesSubTab } from './types';
import type { AffiliateAthleteItem } from './affiliates.types';
import { AthletesSubTabNav } from './athletes-sub-tab-nav';
import { AthletesTable } from './athletes-table';
import { AffiliatesTable } from './affiliates-table';

interface AthletesSectionProps {
  athletes: AthleteItem[];
  affiliates: AffiliateAthleteItem[];
  selectedIds: string[];
  isReadOnly?: boolean;
  onSelectChange: (id: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
  onCreateAthlete: () => void;
  onRefresh?: () => void;
}

/** Aba Atletas do Gestor com sub-abas 'Meus atletas' (clube) e 'Geral' (afiliados). */
export function AthletesSection({
  athletes, affiliates, selectedIds, isReadOnly = false,
  onSelectChange, onSelectAll, onCreateAthlete, onRefresh,
}: AthletesSectionProps) {
  const [subTab, setSubTab] = useState<AthletesSubTab>(() => {
    if (typeof window === 'undefined') return 'meus-atletas';
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'affiliates' || params.get('subtab') === 'geral') return 'geral';
    return 'meus-atletas';
  });

  return (
    <div className="space-y-4">
      <AthletesSubTabNav
        subTab={subTab}
        onSubTabChange={setSubTab}
        clubCount={athletes.length}
        generalCount={affiliates.length}
      />
      {subTab === 'meus-atletas' ? (
        <AthletesTable
          athletes={athletes}
          isReadOnly={isReadOnly}
          selectedIds={selectedIds}
          onSelectChange={onSelectChange}
          onSelectAll={onSelectAll}
          onCreateAthlete={onCreateAthlete}
          onRefresh={onRefresh}
        />
      ) : (
        <AffiliatesTable athletes={affiliates} />
      )}
    </div>
  );
}
