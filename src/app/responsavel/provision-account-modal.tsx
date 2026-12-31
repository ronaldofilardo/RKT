'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { NavIcon } from '@/components/ui/nav-icons';
import { issueDependentFirstAccessLinkApi, provisionDependentAccount } from './guardian-actions.api';
import { ProvisionAccountResult, type ProvisionResultData } from './provision-account-result';

interface ProvisionAccountModalProps {
  open: boolean;
  playerId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function ProvisionAccountModal({ open, playerId, onClose, onSuccess }: ProvisionAccountModalProps) {
  const [mode, setMode] = useState<'link' | 'password'>('link');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProvisionResultData | null>(null);

  if (!open) return null;

  const handleClose = () => {
    setResult(null); setError(null); setEmail(''); setMode('link');
    onClose();
  };

  async function handleConfirm() {
    setLoading(true); setError(null);
    try {
      if (mode === 'link') {
        const data = await issueDependentFirstAccessLinkApi(playerId, email.trim() || undefined);
        setResult({ mode: 'link', ...data });
      } else {
        const data = await provisionDependentAccount(playerId, email.trim() || undefined);
        setResult({ mode: 'password', ...data });
      }
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Erro inesperado.');
    } finally { setLoading(false); }
  }

  return (
    <Modal open={open} onClose={handleClose} title={result ? 'Acesso liberado' : 'Habilitar login do dependente'} size="md">
      <div className="space-y-4">
        {error && <div role="alert" className="p-3 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error text-xs rounded-lg">{error}</div>}
        {!result ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button" onClick={() => setMode('link')}
                className={`min-h-[44px] p-3 rounded-xl border text-left text-xs transition-colors ${mode === 'link' ? 'border-telemetry-volt/60 bg-telemetry-volt/10 text-telemetry-text-primary' : 'border-telemetry-border/30 bg-telemetry-base text-telemetry-text-muted'}`}
              >
                <p className="font-semibold flex items-center gap-1.5"><NavIcon itemKey="link" className="h-3.5 w-3.5 shrink-0" />Link de 1º Acesso</p>
                <p className="text-xs opacity-80 mt-0.5">Dependente cria a própria senha</p>
              </button>
              <button
                type="button" onClick={() => setMode('password')}
                className={`min-h-[44px] p-3 rounded-xl border text-left text-xs transition-colors ${mode === 'password' ? 'border-telemetry-blue/60 bg-telemetry-blue/10 text-telemetry-text-primary' : 'border-telemetry-border/30 bg-telemetry-base text-telemetry-text-muted'}`}
              >
                <p className="font-semibold flex items-center gap-1.5"><NavIcon itemKey="key" className="h-3.5 w-3.5 shrink-0" />Senha Temporária</p>
                <p className="text-xs opacity-80 mt-0.5">Gera login e senha imediata</p>
              </button>
            </div>
            <div>
              <label htmlFor="provision-minor-email" className="block text-xs font-medium text-telemetry-text-muted mb-1">
                E-mail do dependente (opcional)
              </label>
              <input
                id="provision-minor-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="deixe em branco para gerar login automático"
                className="w-full min-h-[44px] border border-telemetry-border/30 rounded-lg px-3 py-2.5 text-base sm:text-sm bg-telemetry-base text-telemetry-text-primary"
              />
            </div>
            <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end pt-2">
              <button type="button" onClick={handleClose} disabled={loading} className="w-full sm:w-auto min-h-[44px] px-3 py-2 text-xs text-telemetry-text-muted hover:text-telemetry-text-primary">Cancelar</button>
              <button type="button" onClick={handleConfirm} disabled={loading} className="w-full sm:w-auto min-h-[44px] px-4 py-2 text-xs bg-telemetry-blue hover:opacity-90 text-white font-semibold rounded-xl">
                {loading ? 'Gerando...' : mode === 'link' ? 'Gerar Link de Acesso' : 'Confirmar e Habilitar'}
              </button>
            </div>
          </>
        ) : (
          <ProvisionAccountResult result={result} onClose={handleClose} />
        )}
      </div>
    </Modal>
  );
}
