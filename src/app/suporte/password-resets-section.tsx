'use client';

import { useState } from 'react';
import type { PendingPasswordResetItem } from './password-resets.types';
import { issuePendingPasswordReset, rejectPendingPasswordReset } from './suporte-mutations';
import { PasswordResetRow } from './password-reset-row';
import { LinkCopyModal } from '@/app/gestor/link-copy-modal';
import { useToast } from '@/components/Toast';
import { extractErrorMessage } from '@/lib/error-parser';

interface PasswordResetsSectionProps {
  items: PendingPasswordResetItem[];
  onRefresh: () => void;
}

export function PasswordResetsSection({ items, onRefresh }: PasswordResetsSectionProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [linkData, setLinkData] = useState<{ open: boolean; name: string; token: string; expiresAt?: string }>({
    open: false, name: '', token: '',
  });
  const { toast } = useToast();

  const handleIssue = async (item: PendingPasswordResetItem) => {
    setBusyId(item.id);
    try {
      const { token, expiresAt } = await issuePendingPasswordReset(item.id);
      setLinkData({ open: true, name: item.user.name, token, expiresAt });
      onRefresh();
    } catch (err) {
      toast({ type: 'error', message: extractErrorMessage(err, 'Erro ao emitir link') });
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (item: PendingPasswordResetItem) => {
    setBusyId(item.id);
    try {
      await rejectPendingPasswordReset(item.id);
      toast({ type: 'success', message: `Pedido de ${item.user.name} rejeitado.` });
      onRefresh();
    } catch (err) {
      toast({ type: 'error', message: extractErrorMessage(err, 'Erro ao rejeitar pedido') });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="p-0 sm:p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-telemetry-text-primary">Pedidos de Redefinição de Senha</h2>
        <p className="text-xs text-telemetry-text-muted">Solicitações abertas em &ldquo;Esqueceu sua senha?&rdquo; aguardando emissão de link (30 min)</p>
      </div>
      <div className="bg-telemetry-card rounded-xl shadow border border-telemetry-border/20 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left border-collapse">
          <thead>
            <tr className="border-b border-telemetry-border/40">
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">Usuário</th>
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">E-mail</th>
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">Contato informado</th>
              <th className="px-3 pb-4 pt-4 text-sm font-medium text-telemetry-text-primary">Solicitado em</th>
              <th className="px-3 pb-4 pt-4 text-right text-sm font-medium text-telemetry-text-primary">Ações</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <PasswordResetRow key={item.id} item={item} busy={busyId === item.id} onIssue={handleIssue} onReject={handleReject} />
            ))}
            {items.length === 0 && (
              <tr><td colSpan={5} className="px-3 py-8 text-center text-telemetry-text-muted text-sm">Nenhum pedido de redefinição pendente.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <LinkCopyModal
        open={linkData.open}
        onOpenChange={(op) => setLinkData((prev) => ({ ...prev, open: op }))}
        title="Link de Redefinição de Senha"
        recipientName={linkData.name}
        token={linkData.token}
        expiresAt={linkData.expiresAt}
        durationLabel="30 minutos"
      />
    </div>
  );
}
