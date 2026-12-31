'use client';

import { useState } from 'react';
import { ProvisionAccountModal } from './provision-account-modal';
import { NavIcon } from '@/components/ui/nav-icons';
import { LinkCopyModal } from '@/app/gestor/link-copy-modal';
import { issueDependentFirstAccessLinkApi } from './guardian-actions.api';

interface AccountStatusCardProps {
  playerId?: string;
  account?: {
    hasAccount: boolean;
    email?: string | null;
    mustChangePassword?: boolean;
    createdAt?: string | null;
  };
  onReload: () => void;
}

export function GuardianAccountStatusCard({ playerId, account, onReload }: AccountStatusCardProps) {
  const [showModal, setShowModal] = useState(false);
  const [reissuing, setReissuing] = useState(false);
  const [reissueError, setReissueError] = useState<string | null>(null);
  const [linkModal, setLinkModal] = useState<{ token: string; expiresAt: string; recipientName: string } | null>(null);
  const hasAccount = account?.hasAccount;

  const handleReissueLink = async () => {
    if (!playerId) return;
    setReissuing(true); setReissueError(null);
    try {
      const res = await issueDependentFirstAccessLinkApi(playerId);
      setLinkModal({ token: res.token, expiresAt: res.expiresAt, recipientName: res.playerName });
      onReload();
    } catch (err) {
      setReissueError(err instanceof Error ? err.message : 'Não foi possível reemitir o link.');
    } finally { setReissuing(false); }
  };

  return (
    <>
      <div className="bg-telemetry-card border border-telemetry-border/20 rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-telemetry-text-primary">Status da Conta de Acesso</h2>
            <p className="text-xs text-telemetry-text-muted mt-0.5">
              Liberação e status de ativação do login individual no aplicativo.
            </p>
          </div>
          <span className={`self-start shrink-0 whitespace-nowrap text-xs font-semibold px-2 py-0.5 rounded border ${
            hasAccount ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-telemetry-elevated text-telemetry-text-muted border-telemetry-border/20'
          }`}>
            {hasAccount ? 'Conta Habilitada' : 'Acesso Não Habilitado'}
          </span>
        </div>

        {reissueError && <p role="alert" className="text-xs text-telemetry-error">{reissueError}</p>}

        {hasAccount ? (
          <div className="text-xs text-telemetry-text-muted space-y-2 pt-2 border-t border-telemetry-border/20">
            <p>Login: <span className="text-telemetry-text-primary font-medium break-all">{account.email}</span></p>
            <p>Primeiro acesso: <span className="text-telemetry-text-primary font-medium">{account.mustChangePassword ? 'Pendente de criação/troca de senha' : 'Concluído'}</span></p>
            {account.createdAt && (
              <p>Habilitada em: <span className="text-telemetry-text-primary font-medium">{new Date(account.createdAt).toLocaleDateString('pt-BR')}</span></p>
            )}
            {playerId && account.mustChangePassword && (
              <button type="button" disabled={reissuing} onClick={() => void handleReissueLink()} className="mt-1 inline-flex items-center justify-center gap-1.5 w-full sm:w-auto min-h-[44px] sm:min-h-[36px] px-3.5 py-2 text-xs rounded-lg border border-telemetry-blue/40 text-telemetry-blue hover:bg-telemetry-blue/10 font-semibold disabled:opacity-50 whitespace-nowrap">
                <NavIcon itemKey="refresh" className="h-3.5 w-3.5 shrink-0" />
                {reissuing ? 'Gerando link...' : 'Reemitir Link de Primeiro Acesso'}
              </button>
            )}
          </div>
        ) : (
          <div className="pt-2 border-t border-telemetry-border/20 space-y-2.5">
            <p className="text-xs text-telemetry-text-muted">O dependente ainda não possui login individual para acessar o app.</p>
            {playerId && (
              <button type="button" onClick={() => setShowModal(true)} className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto min-h-[44px] sm:min-h-[36px] px-3.5 py-2 text-xs bg-telemetry-blue hover:opacity-90 text-white font-semibold rounded-lg whitespace-nowrap">
                <NavIcon itemKey="key" className="h-3.5 w-3.5 shrink-0" />
                Habilitar Login no Aplicativo
              </button>
            )}
          </div>
        )}
      </div>

      {playerId && (
        <ProvisionAccountModal open={showModal} playerId={playerId} onClose={() => setShowModal(false)} onSuccess={onReload} />
      )}
      {linkModal && (
        <LinkCopyModal
          open title="Link de Primeiro Acesso" recipientName={linkModal.recipientName}
          token={linkModal.token} expiresAt={linkModal.expiresAt}
          onOpenChange={(o) => { if (!o) setLinkModal(null); }}
        />
      )}
    </>
  );
}
