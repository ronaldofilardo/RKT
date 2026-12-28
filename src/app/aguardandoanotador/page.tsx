'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import type { AppRouteInput } from '@/lib/app-router';
import { logger } from '@/lib/logger';
import { homeForProfileString } from '@/core/access/home';
import { AnnotatorB4Acceptance } from './annotator-b4-acceptance';
import { fetchMatchStatus } from './match-status.api';

const DashboardPage = dynamic(() => import('@/app/dashboard/page'));

function readUserRole(): string | null {
  return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('user_role') : null;
}

export default function AguardandoAnotadorPage() {
  const router = useRouter();
  const [matchId, setMatchId] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    setIsClient(true);
    const params = new URLSearchParams(window.location.search);
    const id = params.get('matchId');
    logger.debug('[AguardandoAnotadorPage] mount matchId=', id);
    setMatchId(id);
  }, []);

  useEffect(() => {
    if (!matchId) return;

    let inFlight = false;
    const poll = setInterval(async () => {
      if (inFlight || document.visibilityState === 'hidden') return;
      inFlight = true;
      try {
        const match = await fetchMatchStatus(matchId);
        if (match.openForAnnotation || match.state === 'IN_PROGRESS') {
          const isScorerOrStaff = readUserRole() === 'ADMIN';
          router.push((isScorerOrStaff ? `/match/${matchId}/scoring` : `/match/${matchId}`) as AppRouteInput);
        }
      } catch {
        setError('Não foi possível verificar o status. Tentando novamente...');
      } finally {
        inFlight = false;
      }
    }, 3000);

    const timer = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      setElapsed((e) => e + 1);
    }, 1000);
    return () => {
      clearInterval(poll);
      clearInterval(timer);
    };
  }, [matchId, router]);

  if (!isClient) return null;
  if (!matchId) return (<><AnnotatorB4Acceptance /><DashboardPage /></>);

  return (
    <div className="min-h-screen bg-telemetry-base text-telemetry-text-primary flex items-center justify-center px-4">
      <AnnotatorB4Acceptance />
      <div className="text-center max-w-sm">
        <div className="animate-spin rounded-full h-14 w-14 border-4 border-telemetry-border/20 border-t-telemetry-blue mx-auto" />
        <p className="text-telemetry-text-primary mt-6 text-lg font-semibold">Aguardando o início da partida</p>
        <p className="text-telemetry-text-muted text-sm mt-2 leading-relaxed">
          Você será redirecionado assim que a partida começar.
        </p>
        <p className="text-telemetry-text-muted/80 text-xs mt-4 tabular-nums">
          Esperando há {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
        </p>
        {error && <p role="alert" className="text-telemetry-error text-sm mt-3 bg-telemetry-error/10 border border-telemetry-error/30 rounded-lg px-3 py-2">{error}</p>}
        <button
          type="button"
          onClick={() => router.push(homeForProfileString(readUserRole()) as any)}
          className="mt-6 text-telemetry-blue-light hover:underline text-sm"
        >
          Voltar
        </button>
      </div>
    </div>
  );
}
