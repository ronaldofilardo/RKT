'use client';

import { useEffect, useState } from 'react';
import type { RescissionReason } from '@/domain/rescission-rules';

interface PreviewData {
  clubName: string;
  coachesCount: number;
  athletesCount: number;
  cycle: string | null;
  ipcaExemptEligible: boolean;
  estimatedFee: number;
}

interface ClubCloseAccountModalProps {
  clubName: string;
  onClose: () => void;
  onConfirmed: () => void;
}

export function ClubCloseAccountModal({ clubName, onClose, onConfirmed }: ClubCloseAccountModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [reason, setReason] = useState<RescissionReason>('NOT_USING');
  const [confirmText, setConfirmText] = useState('');
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/gestor/club/close-account')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPreview(d?.data ?? null))
      .catch(() => {});
  }, []);

  const showFee = preview && preview.cycle === 'YEARLY' && !(reason === 'IPCA_DISAGREEMENT' && preview.ipcaExemptEligible);

  const handleConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/gestor/club/close-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, clubNameConfirmation: confirmText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Falha ao encerrar conta.');
        return;
      }
      onConfirmed();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-2xl border border-telemetry-border/30 bg-telemetry-card p-5 space-y-4 shadow-xl">
        <h3 className="text-base font-bold text-telemetry-text-primary">Solicitar encerramento ({step}/3)</h3>
        {error && <p className="text-xs text-telemetry-error bg-telemetry-error/10 p-2 rounded-lg">{error}</p>}

        {step === 1 && (
          <div className="space-y-3 text-xs">
            <label htmlFor="close-account-reason" className="block font-medium text-telemetry-text-muted">Motivo do encerramento</label>
            <select id="close-account-reason" value={reason} onChange={(e) => setReason(e.target.value as RescissionReason)} className="w-full rounded-lg border border-telemetry-border/30 bg-telemetry-elevated px-3 py-2 text-telemetry-text-primary">
              <option value="NOT_USING">Não usamos mais</option>
              <option value="MIGRATING">Migrando para outra plataforma</option>
              <option value="IPCA_DISAGREEMENT" disabled={!preview?.ipcaExemptEligible}>Discordância de reajuste {preview?.ipcaExemptEligible ? '(Isento de multa)' : '(Sem reajuste ativo)'}</option>
              <option value="OTHER">Outro</option>
            </select>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-2 text-xs text-telemetry-text-muted">
            <p className="text-amber-300 font-semibold">Impacto no clube, treinadores e atletas:</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>{preview?.coachesCount ?? 0} treinador(es) e {preview?.athletesCount ?? 0} atleta(s) vinculados perderão acesso após a confirmação do suporte.</li>
              <li>A assinatura permanece ativa até a confirmação. Após a confirmação, a conta será suspensa.</li>
              {showFee && <li className="text-telemetry-error font-semibold">Multa rescisória de plano anual (20%): R$ {preview.estimatedFee.toFixed(2)}.</li>}
              {reason === 'IPCA_DISAGREEMENT' && preview?.ipcaExemptEligible && <li className="text-emerald-400">Multa isenta por discordância dentro da janela de reajuste IPCA.</li>}
            </ul>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-2 text-xs">
            <p className="text-telemetry-text-muted">Digite <strong className="text-telemetry-text-primary">{clubName}</strong> para confirmar:</p>
            <input type="text" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder={clubName} className="w-full rounded-lg border border-telemetry-border/30 bg-telemetry-elevated px-3 py-2 text-telemetry-text-primary" />
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-3 py-1.5 text-xs rounded-lg border border-telemetry-border/30 text-telemetry-text-muted">Cancelar</button>
          {step < 3 ? (
            <button type="button" onClick={() => setStep((step + 1) as 2 | 3)} className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-telemetry-blue text-white">Avançar</button>
          ) : (
            <button type="button" disabled={submitting || confirmText.trim().toLowerCase() !== clubName.trim().toLowerCase()} onClick={handleConfirm} className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-telemetry-error text-white disabled:opacity-50">
              {submitting ? 'Enviando...' : 'Solicitar encerramento'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
