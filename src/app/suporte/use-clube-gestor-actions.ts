'use client';

import { useState } from 'react';
import type { UserItem } from './types';
import { useToast } from '@/components/Toast';
import { extractErrorMessage } from '@/lib/error-parser';
import { createSupportPasswordReset, revokeUserSessions } from './gestores.api';

export interface GestorLinkModalState {
  open: boolean;
  name: string;
  token: string;
  expiresAt?: string;
}

export function useClubeGestorActions(onRefresh?: () => void) {
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<UserItem | null>(null);
  const [revoking, setRevoking] = useState(false);
  const [linkData, setLinkData] = useState<GestorLinkModalState>({ open: false, name: '', token: '' });
  const { toast } = useToast();

  const handleGenerateLink = async (user: UserItem) => {
    try {
      const data = await createSupportPasswordReset(user.id);
      setLinkData({ open: true, name: user.name, token: data.token, expiresAt: data.expiresAt });
      onRefresh?.();
    } catch (err) {
      toast({ type: 'error', message: extractErrorMessage(err, 'Erro ao gerar link de senha') });
    }
  };

  const confirmRevokeSessions = async () => {
    if (!revokeTarget) return;
    setRevoking(true);
    try {
      await revokeUserSessions(revokeTarget.id);
      toast({ type: 'success', message: `Sessões de ${revokeTarget.name} foram revogadas com sucesso.` });
      setRevokeTarget(null);
    } catch (err) {
      toast({ type: 'error', message: extractErrorMessage(err, 'Erro ao revogar sessões') });
    } finally {
      setRevoking(false);
    }
  };

  return {
    editingUser, setEditingUser,
    revokeTarget, setRevokeTarget, revoking,
    linkData, setLinkData,
    handleGenerateLink, confirmRevokeSessions,
  };
}
