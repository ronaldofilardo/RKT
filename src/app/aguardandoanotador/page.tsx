'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardPage from '@/app/dashboard/page';
import type { AppRouteInput } from '@/lib/app-router';
import { logger } from '@/lib/logger';
import { homeForProfileString } from '@/core/access/home';
import { AnnotatorB4Acceptance } from './annotator-b4-acceptance';

function readUserRole(): string | null {
  if (typeof document !== 'undefined') {
    const match = document.cookie.match(/(?:^|;\s*)user_role=([^;]+)/);
    if (match?.[1]) return decodeURIComponent(match[1]);
  }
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
        const res = await fetch(`/api/matches/${matchId}/status`, { credentials: 'include' });
        if (!res.ok) throw new Error('Falha ao verificar status');
        const json = await res.json();
        const match = (json?.data ?? json) as { openForAnnotation?: boolean; state?: string };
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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <AnnotatorB4Acceptance />
      <div className="text-center max-w-sm">
        <div className="animate-spin rounded-full h-14 w-14 border-4 border-sky-200 border-t-sky-600 mx-auto" />
        <p className="text-gray-700 mt-6 text-lg font-semibold">Aguardando o início da partida</p>
        <p className="text-gray-400 text-sm mt-2 leading-relaxed">
          Você será redirecionado assim que a partida começar.
        </p>
        <p className="text-gray-300 text-xs mt-4">
          Esperando há {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
        </p>
        {error && <p className="text-red-500 text-sm mt-3 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
        <button
          onClick={() => router.push(homeForProfileString(readUserRole()) as any)}
          className="mt-6 text-sky-600 hover:text-sky-700 underline text-sm"
        >
          ← Voltar
        </button>
      </div>
    </div>
  );
}
