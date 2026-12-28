'use client';

import { useState } from 'react';
import { useToast } from '@/components/Toast';
import { CheckIcon, CopyIcon } from './link-copy-icons';
import { formatLinkExpiry } from './link-copy-modal.logic';

interface AthletesMinorConsentPendingProps {
  guardianName?: string;
  guardianNoticeToken: string;
  expiresAt?: string;
  onClose: () => void;
}

export function AthletesMinorConsentPending({
  guardianName, guardianNoticeToken, expiresAt, onClose,
}: AthletesMinorConsentPendingProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const inviteLink = `${origin}/responsavel/convite/${guardianNoticeToken}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ type: 'warning', message: 'Não foi possível copiar automaticamente. Selecione o link e copie manualmente.' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-3 bg-telemetry-alert/15 border border-telemetry-alert/35 rounded-xl space-y-1">
        <span className="text-xs font-semibold text-telemetry-alert block">Autorização Prévia Obrigatória</span>
        <p className="text-[11px] text-telemetry-text-muted leading-relaxed">
          Pelas diretrizes de proteção do menor (ECA Digital e LGPD), o responsável legal deve autorizar o uso da plataforma antes que o atleta possa criar sua senha de acesso.
        </p>
      </div>

      <div className="bg-telemetry-base border border-telemetry-border/30 rounded-xl p-3 space-y-2">
        <span className="text-xs font-medium text-telemetry-text-primary block">
          Link de Consentimento do Responsável ({guardianName || 'Responsável'})
        </span>
        <p className="text-[11px] text-telemetry-text-muted">Envie para o responsável autorizar o menor:</p>
        <div className="flex gap-2">
          <input readOnly value={inviteLink} className="flex-1 bg-telemetry-elevated/60 border border-telemetry-border/20 rounded p-1.5 text-xs font-mono select-all" />
          <button type="button" onClick={handleCopy} className="bg-telemetry-blue text-white px-3 py-1 rounded text-xs flex items-center gap-1 font-medium">
            {copied ? <CheckIcon /> : <CopyIcon />} {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
      </div>

      <div className="text-[11px] text-telemetry-text-muted bg-telemetry-elevated/30 p-2.5 rounded-lg border border-telemetry-border/20">
        {formatLinkExpiry(expiresAt)} • Uso único
      </div>

      <div className="flex justify-end pt-1">
        <button type="button" onClick={onClose} className="bg-telemetry-elevated text-telemetry-text-primary font-medium py-1.5 px-4 rounded-lg text-xs hover:bg-telemetry-elevated/80">
          Fechar
        </button>
      </div>
    </div>
  );
}
