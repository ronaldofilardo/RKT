'use client';

import { useState } from 'react';
import type { ClubMatchItem } from './types';
import { executeDeleteMatch } from './gestor-match-actions.logic';

interface UseGestorDeleteMatchParams {
  matchToDelete: ClubMatchItem | null;
  setMatchToDelete: (m: ClubMatchItem | null) => void;
  fetchMatchesData: () => Promise<void>;
  onRemoveMatch?: (id: string) => void;
  toast: (opts: { type: 'success' | 'error'; message: string }) => void;
}

/** Gerencia confirmação, loading e tratamento de erro (R-29) da exclusão no gestor. */
export function useGestorDeleteMatch({
  matchToDelete,
  setMatchToDelete,
  fetchMatchesData,
  onRemoveMatch,
  toast,
}: UseGestorDeleteMatchParams) {
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const cancelDelete = () => {
    if (deleting) return;
    setDeleteError(null);
    setMatchToDelete(null);
  };

  const confirmDelete = async () => {
    if (!matchToDelete || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    const target = matchToDelete;
    let result: Awaited<ReturnType<typeof executeDeleteMatch>>;
    try {
      result = await executeDeleteMatch(target);
    } catch {
      result = { ok: false, error: 'Erro de conexão ao excluir a partida.' };
    } finally {
      setDeleting(false);
    }

    if (result.ok) {
      setMatchToDelete(null);
      onRemoveMatch?.(target.id);
      const msg = target.state === 'FINISHED' ? 'Partida encerrada arquivada com sucesso.' : 'Partida excluída com sucesso.';
      toast({ type: 'success', message: msg });
      await fetchMatchesData().catch(() => undefined);
      return;
    }

    const msg = result.error || 'Erro ao excluir partida.';
    setDeleteError(msg);
    toast({ type: 'error', message: msg });
  };

  const isFinished = matchToDelete?.state === 'FINISHED';
  return { deleting, deleteError, isFinished, cancelDelete, confirmDelete };
}
