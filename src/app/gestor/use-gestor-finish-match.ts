'use client';

import { useState } from 'react';
import type { ClubMatchItem } from './types';

interface UseGestorFinishMatchArgs {
  matchToFinish: ClubMatchItem | null;
  setMatchToFinish: (match: ClubMatchItem | null) => void;
  fetchMatchesData: () => Promise<void>;
  toast: (options: { type: 'success' | 'error'; message: string }) => void;
}

export function useGestorFinishMatch({
  matchToFinish,
  setMatchToFinish,
  fetchMatchesData,
  toast,
}: UseGestorFinishMatchArgs) {
  const [finishing, setFinishing] = useState(false);

  const cancelFinish = () => {
    if (finishing) return;
    setMatchToFinish(null);
  };

  const confirmFinish = async () => {
    if (!matchToFinish || finishing) return;
    setFinishing(true);
    try {
      const res = await fetch(`/api/matches/${matchToFinish.id}/finish`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'OUTRO', note: 'Encerrada pelo gestor' }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
        toast({ type: 'error', message: body.message || body.error || 'Não foi possível finalizar a partida.' });
        return;
      }
      setMatchToFinish(null);
      toast({ type: 'success', message: 'Partida finalizada e anotadores encerrados.' });
      await fetchMatchesData();
    } catch {
      toast({ type: 'error', message: 'Erro de conexão ao finalizar a partida.' });
    } finally {
      setFinishing(false);
    }
  };

  return { finishing, cancelFinish, confirmFinish };
}
