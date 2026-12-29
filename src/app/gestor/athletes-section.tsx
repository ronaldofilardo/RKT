'use client';

import { useEffect, useState } from 'react';
import type { AthleteItem, AthletesSubTab, PendingRequestItem } from './types';
import type { AffiliateAthleteItem } from './affiliates.types';
import type { ClubStatusFilter } from './status-filter-tabs';
import { AthletesSubTabNav } from './athletes-sub-tab-nav';
import { AthletesTable } from './athletes-table';
import { GestorAvulsosTable } from './gestor-avulsos-table';
import { AffiliatesTable } from './affiliates-table';
import { SolicitacoesTable } from './solicitacoes-table';
import type { UnlinkRequestItem } from './unlink-requests-panel';

interface AthletesSectionProps {
  athletes: AthleteItem[]; athletesLoading?: boolean; athletesError?: string | null; onRetryAthletes?: () => void;
  athleteFilter?: ClubStatusFilter; onAthleteFilterChange?: (next: ClubStatusFilter) => void;
  athletesHasMore?: boolean; loadingMoreAthletes?: boolean; onLoadMoreAthletes?: () => void;
  affiliates: AffiliateAthleteItem[]; affiliatesLoading?: boolean; affiliatesError?: string | null; onRetryAffiliates?: () => void;
  affiliatesHasMore?: boolean; loadingMoreAffiliates?: boolean; onLoadMoreAffiliates?: () => void;
  requests?: PendingRequestItem[]; unlinkRequests?: UnlinkRequestItem[]; unlinkLoading?: boolean; unlinkError?: string | null;
  selectedIds: string[]; isReadOnly?: boolean;
  onSelectChange: (id: string, checked: boolean) => void; onSelectAll: (checked: boolean, visibleIds?: string[]) => void;
  onCreateAthlete: () => void; onRefresh?: () => void;
  onRefreshRequests?: () => void; onRefreshUnlink?: () => void; onLoadAffiliates?: () => void;
}

/** Aba Atletas do Gestor com sub-abas 'Meus atletas', 'Geral' e 'Solicitações'. */
export function AthletesSection({
  athletes, athletesLoading = false, athletesError = null, onRetryAthletes,
  athleteFilter = 'ACTIVE', onAthleteFilterChange,
  athletesHasMore, loadingMoreAthletes, onLoadMoreAthletes,
  affiliates, affiliatesLoading, affiliatesError = null, onRetryAffiliates,
  affiliatesHasMore, loadingMoreAffiliates, onLoadMoreAffiliates,
  requests = [], unlinkRequests = [], unlinkLoading = false, unlinkError = null,
  selectedIds, isReadOnly = false,
  onSelectChange, onSelectAll, onCreateAthlete, onRefresh, onRefreshRequests, onRefreshUnlink, onLoadAffiliates,
}: AthletesSectionProps) {
  const [subTab, setSubTab] = useState<AthletesSubTab>(() => {
    if (typeof window === 'undefined') return 'meus-atletas';
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'affiliates' || params.get('subtab') === 'geral') return 'geral';
    if (params.get('subtab') === 'avulsos') return 'avulsos';
    if (params.get('tab') === 'solicitacoes' || params.get('subtab') === 'solicitacoes') return 'solicitacoes';
    return 'meus-atletas';
  });

  useEffect(() => {
    if (subTab === 'geral') onLoadAffiliates?.();
  }, [subTab, onLoadAffiliates]);

  return (
    <div className="space-y-4">
      <AthletesSubTabNav
        subTab={subTab}
        onSubTabChange={setSubTab}
        requestsCount={requests.length + unlinkRequests.length}
      />
      {subTab === 'meus-atletas' && (
        <AthletesTable
          athletes={athletes} loading={athletesLoading} error={athletesError} onRetry={onRetryAthletes}
          statusFilter={athleteFilter} onStatusFilterChange={onAthleteFilterChange}
          isReadOnly={isReadOnly} selectedIds={selectedIds}
          onSelectChange={onSelectChange} onSelectAll={onSelectAll}
          onCreateAthlete={onCreateAthlete} onRefresh={onRefresh}
          hasMore={athletesHasMore} loadingMore={loadingMoreAthletes} onLoadMore={onLoadMoreAthletes}
        />
      )}
      {subTab === 'avulsos' && <GestorAvulsosTable />}
      {subTab === 'geral' && (
        <AffiliatesTable
          athletes={affiliates} loading={affiliatesLoading} error={affiliatesError} onRetry={onRetryAffiliates}
          hasMore={affiliatesHasMore} loadingMore={loadingMoreAffiliates} onLoadMore={onLoadMoreAffiliates}
        />
      )}
      {subTab === 'solicitacoes' && (
        <SolicitacoesTable
          requests={requests} unlinkRequests={unlinkRequests} unlinkLoading={unlinkLoading} unlinkError={unlinkError}
          onRefresh={onRefreshRequests ?? onRefresh ?? (() => {})} onRefreshUnlink={onRefreshUnlink ?? (() => {})}
        />
      )}
    </div>
  );
}
