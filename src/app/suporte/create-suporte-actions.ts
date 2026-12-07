import type { TrainingCenter, SuporteData } from './types';
import { patchUser, patchTrainingCenter } from './suporte-mutations';

export function computeSuporteCounts(data: SuporteData) {
  const { clubs, users, memberships } = data;
  const userIdsWithMemberships = new Set(memberships.map((m) => m.userId));
  const clubById = new Map(clubs.map((c) => [c.id, c]));
  const userById = new Map(users.map((u) => [u.id, u]));
  const gestoresCount = memberships.filter((m) =>
    m.kind === 'GESTOR' &&
    m.status === 'ACTIVE' &&
    (!m.ctId || clubById.get(m.ctId)?.closureStatus !== 'APPROVED') &&
    userById.get(m.userId)?.isActive !== false,
  ).length;
  return {
    gestoresCount,
    avulsosCount: users.filter((u) => !userIdsWithMemberships.has(u.id)).length,
    externosCount: data.externos?.totalAthletes ?? 0,
    pendingClosureCount: clubs.filter((c) => c.closureStatus === 'PENDING').length,
    pendingResets: data.passwordResets ?? [],
  };
}

interface CreateSuporteActionsParams {
  onRetry: () => void;
  setError: (msg: string) => void;
  closeEditClub: () => void;
}

/** Handlers de mutação do painel de suporte (bloquear/reativar/encerrar clube, editar usuário/clube). */
export function createSuporteActions({ onRetry, setError, closeEditClub }: CreateSuporteActionsParams) {
  const handleSuspend = async (ctId: string) => {
    try { await patchTrainingCenter(ctId, { status: 'SUSPENDED' }); onRetry(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Erro ao bloquear clube'); }
  };

  const handleReactivate = async (ctId: string) => {
    try { await patchTrainingCenter(ctId, { status: 'ACTIVE' }); onRetry(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Erro ao reativar clube'); }
  };

  const handleEditUser = async (userId: string, val: any) => {
    await patchUser(userId, val);
    onRetry();
  };

  const handleEditClub = async (ctId: string, val: any) => {
    try {
      await patchTrainingCenter(ctId, val);
      closeEditClub();
      onRetry();
    } catch (err) { setError(err instanceof Error ? err.message : 'Erro ao editar clube'); }
  };

  const handleClosureDecision = async (ct: TrainingCenter, decision: 'CONFIRM' | 'REJECT') => {
    const confirmed = decision === 'CONFIRM'
      ? window.confirm(`Confirmar o encerramento da academia ${ct.name}? Gestor, treinadores e atletas perderão acesso.`)
      : window.confirm(`Recusar o pedido de encerramento da academia ${ct.name}?`);
    if (!confirmed) return;
    try {
      const res = await fetch(`/api/suporte/clubs/${ct.id}/closure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.message || 'Falha ao processar encerramento');
      onRetry();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao processar encerramento');
    }
  };

  return { handleSuspend, handleReactivate, handleEditUser, handleEditClub, handleClosureDecision };
}
