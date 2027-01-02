'use client';

import { useEffect, useRef, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardChrome } from '@/app/dashboard/components/DashboardChrome';
import { useAreaPath } from '@/hooks/use-area-path';
import { redirectToLogin } from '@/lib/auth-client';
import { MatchDetailView } from './match-detail.view';
import type { MatchDetail } from './match-detail.types';
import { fetchMatchDetail } from './match-detail.api';

/**
 * Detalhe da partida (`/match/[id]`).
 *
 * É o destino do pós-criação quando a partida é agendada para o futuro
 * (ver `resolvePostMatchRedirect`): mostra identificação, situação e as datas
 * automáticas (criação, início da anotação, agendamento e fim), com atalho
 * para o placar ou para o relatório.
 */
export default function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: matchId } = use(params);
  const router = useRouter();
  const toAreaPath = useAreaPath();

  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchedMatchIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (fetchedMatchIdRef.current === matchId) return;
    fetchedMatchIdRef.current = matchId;

    void fetchMatchDetail(matchId)
      .then((result) => {
        if (result.unauthorized) {
          redirectToLogin();
          return;
        }
        setMatch(result.match);
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Erro ao carregar partida');
        setLoading(false);
      });
  }, [matchId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-dvh bg-telemetry-base">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-telemetry-blue" />
      </div>
    );
  }

  if (error || !match) {
    return (
      <div className="flex items-center justify-center h-dvh bg-telemetry-base">
        <div className="text-center p-6 bg-telemetry-card rounded-2xl border border-telemetry-border/10">
          <p className="text-telemetry-alert font-semibold">{error ?? 'Partida não encontrada'}</p>
          <button
            type="button"
            onClick={() => router.push(toAreaPath('/dashboard') as never)}
            className="mt-4 text-telemetry-blue underline hover:opacity-80 transition-opacity"
          >
            Voltar ao dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-telemetry-base text-telemetry-text-primary">
      <DashboardChrome title="Detalhe da Partida" />
      <MatchDetailView match={match} onBack={() => router.push(toAreaPath('/dashboard') as never)} />
    </div>
  );
}
