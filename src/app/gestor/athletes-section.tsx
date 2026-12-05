'use client';

import { useEffect, useState } from 'react';
import type { AthleteItem, AthletesSubTab, PendingRequestItem } from './types';
import type { AffiliateAthleteItem } from './affiliates.types';
import { AthletesSubTabNav } from './athletes-sub-tab-nav';
import { AthletesTable } from './athletes-table';
import { AffiliatesTable } from './affiliates-table';
import { SolicitacoesTable } from './solicitacoes-table';

interface AthletesSectionProps {
  athletes: AthleteItem[];
  affiliates: AffiliateAthleteItem[];
  affiliatesLoading?: boolean;
  affiliatesHasMore?: boolean;
  loadingMoreAffiliates?: boolean;
  onLoadMoreAffiliates?: () => void;
  requests?: PendingRequestItem[];
  selectedIds: string[];
  isReadOnly?: boolean;
  onSelectChange: (id: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
  onCreateAthlete: () => void;
  onRefresh?: () => void;
  onRefreshRequests?: () => void;
  onLoadAffiliates?: () => void;
}

/** Aba Atletas do Gestor com sub-abas 'Meus atletas', 'Geral' e 'Solicitações'. */
export function AthletesSection({
  athletes, affiliates, affiliatesLoading, affiliatesHasMore, loadingMoreAffiliates, onLoadMoreAffiliates,
  requests = [], selectedIds, isReadOnly = false,
  onSelectChange, onSelectAll, onCreateAthlete, onRefresh, onRefreshRequests, onLoadAffiliates,
}: AthletesSectionProps) {
  const [subTab, setSubTab] = useState<AthletesSubTab>(() => {
    if (typeof window === 'undefined') return 'meus-atletas';
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'affiliates' || params.get('subtab') === 'geral') return 'geral';
    if ((params.get('tab') === 'solicitacoes' || params.get('subtab') === 'solicitacoes') && requests.length > 0) {
      return 'solicitacoes';
    }
    return 'meus-atletas';
  });

  const activeSubTab = subTab === 'solicitacoes' && requests.length === 0 ? 'meus-atletas' : subTab;

  useEffect(() => {
    if (activeSubTab === 'geral') onLoadAffiliates?.();
  }, [activeSubTab, onLoadAffiliates]);

  return (
    <div className="space-y-4">
      <AthletesSubTabNav
        subTab={activeSubTab}
        onSubTabChange={setSubTab}
        clubCount={athletes.length}
        generalCount={affiliates.length}
        requestsCount={requests.length}
      />
      {activeSubTab === 'meus-atletas' && (
        <AthletesTable
          athletes={athletes} isReadOnly={isReadOnly} selectedIds={selectedIds}
          onSelectChange={onSelectChange} onSelectAll={onSelectAll}
          onCreateAthlete={onCreateAthlete} onRefresh={onRefresh}
        />
      )}
      {activeSubTab === 'geral' && (
        <AffiliatesTable
          athletes={affiliates}
          loading={affiliatesLoading}
          hasMore={affiliatesHasMore}
          loadingMore={loadingMoreAffiliates}
          onLoadMore={onLoadMoreAffiliates}
        />
      )}
      {activeSubTab === 'solicitacoes' && (
        <SolicitacoesTable requests={requests} onRefresh={onRefreshRequests ?? onRefresh ?? (() => {})} />
      )}
    </div>
  );
}
