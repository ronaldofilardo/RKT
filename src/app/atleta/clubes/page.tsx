'use client';

import { useCallback, useEffect, useState } from 'react';
import { DashboardChrome } from '@/app/dashboard/components/DashboardChrome';
import { ClubRequestItem, type ClubOption } from './club-request-item';
import { ClubRequestsBrowser } from './club-requests-browser';
import { fetchClubRequestTargets, submitClubRequest } from './club-requests.api';

export default function AtletaClubesPage() {
  const [items, setItems] = useState<ClubOption[]>([]);
  const [activeLink, setActiveLink] = useState<ClubOption | null>(null);
  const [hasPending, setHasPending] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'CT' | 'COACH'>('ALL');
  const [query, setQuery] = useState('');
  const [isMinor, setIsMinor] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadTargets = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const data = await fetchClubRequestTargets(q);
      setIsMinor(data.isMinor);
      setActiveLink(data.activeLink);
      setHasPending(data.hasPending);
      setItems(data.items);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro ao carregar opções.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadTargets(''); }, [loadTargets]);

  const handleRequest = async (targetId: string, kind: 'CT' | 'COACH') => {
    setSubmittingId(targetId);
    setFeedback(null);
    try {
      const result = await submitClubRequest(targetId, kind);
      setFeedback(result.message);
      if (result.ok) await loadTargets(query);
    } finally {
      setSubmittingId(null);
    }
  };

  const pageTitle = activeLink
    ? (activeLink.kind === 'COACH' ? 'Meu Treinador Particular' : 'Meu Clube')
    : 'Vincular a Clube ou Treinador';

  return (
    <div className="min-h-dvh bg-telemetry-base">
      <DashboardChrome title={pageTitle} />
      <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
        <header className="space-y-1">
          <h1 className="text-xl font-bold text-telemetry-text-primary">{pageTitle}</h1>
          <p className="text-xs sm:text-sm text-telemetry-text-secondary">
            {activeLink
              ? 'Um atleta só pode manter vínculo ativo com um clube ou treinador particular por vez.'
              : 'Solicite vínculo a um clube, academia ou treinador particular. Sua conta pessoal continua ativa mesmo se o vínculo for encerrado.'}
          </p>
        </header>
        {isMinor ? (
          <div className="rounded-xl border border-telemetry-alert/30 bg-telemetry-alert/10 p-4 text-xs sm:text-sm text-telemetry-alert-light">
            Para atletas menores de 18 anos, somente o responsável legal pode solicitar vínculo a um clube ou treinador particular.
          </div>
        ) : activeLink ? (
          <ul className="space-y-3">
            <ClubRequestItem club={activeLink} submitting={false} onRequest={handleRequest} />
          </ul>
        ) : (
          <ClubRequestsBrowser
            items={items}
            filter={filter}
            query={query}
            hasPending={hasPending}
            loading={loading}
            submittingId={submittingId}
            feedback={feedback}
            onFilterChange={setFilter}
            onQueryChange={setQuery}
            onSearch={() => void loadTargets(query)}
            onRequest={handleRequest}
          />
        )}
      </div>
    </div>
  );
}
