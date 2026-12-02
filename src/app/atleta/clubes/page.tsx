'use client';

import { useCallback, useEffect, useState } from 'react';
import { DashboardChrome } from '@/app/dashboard/components/DashboardChrome';
import { ClubRequestItem, type ClubOption } from './club-request-item';

export default function AtletaClubesPage() {
  const [items, setItems] = useState<ClubOption[]>([]);
  const [activeLink, setActiveLink] = useState<ClubOption | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'CT' | 'COACH'>('ALL');
  const [query, setQuery] = useState('');
  const [isMinor, setIsMinor] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadTargets = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/atletas/me/club-requests?q=${encodeURIComponent(q)}`, { cache: 'no-store' });
      const data = await res.json();
      setIsMinor(Boolean(data.isMinor));
      setActiveLink(data.activeLink ?? null);
      setItems([...(Array.isArray(data.items) ? data.items : []), ...(Array.isArray(data.coaches) ? data.coaches : [])]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadTargets(''); }, [loadTargets]);

  const handleRequest = async (targetId: string, kind: 'CT' | 'COACH') => {
    setSubmittingId(targetId);
    setFeedback(null);
    try {
      const payload = kind === 'COACH' ? { kind: 'COACH', coachUserId: targetId } : { kind: 'CT', ctId: targetId };
      const res = await fetch('/api/atletas/me/club-requests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      setFeedback(res.ok ? 'Solicitação enviada com sucesso.' : data.message ?? 'Erro ao solicitar vínculo.');
      if (res.ok) await loadTargets(query);
    } finally {
      setSubmittingId(null);
    }
  };

  const visibleItems = items.filter((item) => filter === 'ALL' || item.kind === filter);

  const pageTitle = activeLink ? (activeLink.kind === 'COACH' ? 'Meu Treinador Particular' : 'Meu Clube') : 'Vincular a Clube ou Treinador';

  return (
    <div className="min-h-screen bg-telemetry-base">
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
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-200">
          Para atletas menores de 18 anos, somente o responsável legal pode solicitar vínculo a um clube ou treinador particular.
        </div>
      ) : activeLink ? (
        <ul className="space-y-3">
          <ClubRequestItem club={activeLink} submitting={false} onRequest={handleRequest} />
        </ul>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'CT', 'COACH'] as const).map((kind) => (
              <button key={kind} type="button" onClick={() => setFilter(kind)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${filter === kind ? 'bg-telemetry-blue text-white border-telemetry-blue' : 'bg-telemetry-card text-telemetry-text-muted border-telemetry-border/30'}`}>
                {kind === 'ALL' ? 'Todos' : kind === 'CT' ? 'Clubes' : 'Treinadores Particulares'}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar clube ou treinador por nome..." className="flex-1 rounded-lg border border-telemetry-border/40 bg-telemetry-surface px-3 py-2 text-sm text-telemetry-text-primary" />
            <button type="button" onClick={() => loadTargets(query)} className="px-4 py-2 rounded-lg bg-telemetry-blue text-white text-sm font-medium">Buscar</button>
          </div>
          {feedback && <p className="text-xs sm:text-sm text-telemetry-blue-light">{feedback}</p>}
          {loading ? <p className="text-sm text-telemetry-text-muted">Carregando opções...</p> : visibleItems.length === 0 ? <p className="text-sm text-telemetry-text-muted">Nenhum clube ou treinador encontrado.</p> : (
            <ul className="space-y-3">
              {visibleItems.map((item) => (
                <ClubRequestItem key={`${item.kind}-${item.id}`} club={item} submitting={submittingId === item.id} onRequest={handleRequest} />
              ))}
            </ul>
          )}
        </>
      )}
      </div>
    </div>
  );
}
