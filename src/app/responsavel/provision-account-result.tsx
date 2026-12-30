'use client';

import { useState } from 'react';
import { buildResetLink, formatLinkExpiry } from '@/app/gestor/link-copy-modal.logic';

export type ProvisionResultData =
  | { mode: 'link'; token: string; expiresAt: string; identifier: string; playerName: string }
  | { mode: 'password'; identifier: string; tempPassword: string; playerName: string };

interface ProvisionAccountResultProps {
  result: ProvisionResultData;
  onClose: () => void;
}

export function ProvisionAccountResult({ result, onClose }: ProvisionAccountResultProps) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const resetLink = result.mode === 'link' ? buildResetLink(origin, result.token) : null;

  const handleCopy = () => {
    const txt = result.mode === 'link'
      ? `Acesso RKT para ${result.playerName}:\nLogin: ${result.identifier}\nLink de primeiro acesso: ${resetLink}`
      : `Acesso RKT para ${result.playerName}:\nLogin: ${result.identifier}\nSenha temporária: ${result.tempPassword}\nLink: ${origin}/login`;
    void navigator.clipboard?.writeText(txt)?.catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-3">
      <div className="p-3 bg-telemetry-elevated rounded-xl border border-telemetry-border/15 space-y-1.5 text-xs">
        <p>Login: <strong className="text-telemetry-text-primary font-sans tabular-nums">{result.identifier}</strong></p>
        {result.mode === 'password' ? (
          <p>Senha temporária: <strong className="text-telemetry-text-primary font-mono">{result.tempPassword}</strong></p>
        ) : (
          <div className="space-y-1">
            <p className="text-telemetry-text-muted">Link de primeiro acesso (uso único):</p>
            <p className="font-mono text-[11px] text-telemetry-text-primary break-all select-all bg-telemetry-base p-2 rounded border border-telemetry-border/20">
              {resetLink}
            </p>
            <p className="text-[11px] text-telemetry-alert">{formatLinkExpiry(result.expiresAt)}</p>
          </div>
        )}
      </div>
      <p className="text-[11px] text-telemetry-text-muted">
        {result.mode === 'link'
          ? 'Envie o link ao dependente para que ele crie a própria senha e ative o acesso.'
          : 'No primeiro login, o sistema exigirá a troca da senha inicial.'}
      </p>
      <div className="flex gap-2 justify-end pt-2">
        <button
          type="button" onClick={handleCopy}
          className="px-3.5 py-2 text-xs bg-telemetry-elevated hover:bg-telemetry-active text-telemetry-text-primary border border-telemetry-border/20 font-medium rounded-xl"
        >
          {copied ? 'Copiado!' : result.mode === 'link' ? 'Copiar Link e Login' : 'Copiar Credenciais'}
        </button>
        <button type="button" onClick={onClose} className="px-4 py-2 text-xs bg-telemetry-blue hover:opacity-90 text-white font-semibold rounded-xl">
          Concluído
        </button>
      </div>
    </div>
  );
}
