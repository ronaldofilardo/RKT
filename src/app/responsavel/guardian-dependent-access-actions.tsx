'use client';

import { useState } from 'react';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';
import { ProvisionAccountModal } from './provision-account-modal';
import { NavIcon } from '@/components/ui/nav-icons';
import { LinkCopyModal } from '@/app/gestor/link-copy-modal';
import { issueDependentFirstAccessLinkApi } from './guardian-actions.api';

interface GuardianDependentAccessActionsProps {
  dependent: DependentSummary;
  onUpdated?: () => void;
}

export function GuardianDependentAccessActions({ dependent, onUpdated }: GuardianDependentAccessActionsProps) {
  const [provisionOpen, setProvisionOpen] = useState(false);
  const [reissuing, setReissuing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [linkModal, setLinkModal] = useState<{ token: string; expiresAt: string; recipientName: string } | null>(null);

  const accountLabel = dependent.hasAccount
    ? dependent.mustChangePassword
      ? 'Primeiro acesso pendente'
      : dependent.email ? `Conta ativa (${dependent.email})` : 'Conta ativa'
    : 'Sem conta de acesso';

  const handleReissue = async () => {
    setReissuing(true); setError(null);
    try {
      const res = await issueDependentFirstAccessLinkApi(dependent.playerId);
      setLinkModal({ token: res.token, expiresAt: res.expiresAt, recipientName: res.playerName });
      onUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao reemitir link');
    } finally { setReissuing(false); }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium px-2 py-0.5 rounded bg-telemetry-elevated text-telemetry-text-muted break-all">
        {accountLabel}
      </span>
      {!dependent.hasAccount && (
        <button
          type="button" onClick={() => setProvisionOpen(true)}
          className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3 py-2 rounded-lg bg-telemetry-blue/15 border border-telemetry-blue/40 text-xs font-semibold text-telemetry-blue-light hover:bg-telemetry-blue/25 whitespace-nowrap"
        >
          <NavIcon itemKey="key" className="h-3.5 w-3.5 shrink-0" />
          Habilitar Login
        </button>
      )}
      {dependent.hasAccount && dependent.mustChangePassword && (
        <button
          type="button" disabled={reissuing} onClick={() => void handleReissue()}
          className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3 py-2 rounded-lg border border-telemetry-blue/40 text-xs font-semibold text-telemetry-blue-light hover:bg-telemetry-blue/15 disabled:opacity-50 whitespace-nowrap"
        >
          <NavIcon itemKey="refresh" className="h-3.5 w-3.5 shrink-0" />
          {reissuing ? 'Gerando...' : 'Reemitir Link'}
        </button>
      )}
      {error && <span role="alert" className="text-xs text-telemetry-error">{error}</span>}
      <ProvisionAccountModal open={provisionOpen} playerId={dependent.playerId} onClose={() => setProvisionOpen(false)} onSuccess={() => onUpdated?.()} />
      {linkModal && (
        <LinkCopyModal
          open title="Link de Primeiro Acesso" recipientName={linkModal.recipientName}
          token={linkModal.token} expiresAt={linkModal.expiresAt}
          onOpenChange={(o) => { if (!o) setLinkModal(null); }}
        />
      )}
    </div>
  );
}
