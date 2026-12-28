'use client';

import type { RescissionReason } from '@/domain/rescission-rules';

export interface CloseAccountPreviewData {
  clubName: string;
  coachesCount: number;
  athletesCount: number;
  cycle: string | null;
  ipcaExemptEligible: boolean;
  estimatedFee: number;
}

interface ClubCloseAccountModalBodyProps {
  step: 1 | 2 | 3;
  clubName: string;
  reason: RescissionReason;
  confirmText: string;
  preview: CloseAccountPreviewData | null;
  showFee: boolean | null;
  onReasonChange: (reason: RescissionReason) => void;
  onConfirmTextChange: (text: string) => void;
}

export function ClubCloseAccountModalBody({
  step, clubName, reason, confirmText, preview, showFee, onReasonChange, onConfirmTextChange,
}: ClubCloseAccountModalBodyProps) {
  if (step === 1) {
    return (
      <div className="space-y-3 text-xs">
        <label htmlFor="close-account-reason" className="block font-medium text-telemetry-text-muted">Motivo do encerramento</label>
        <select id="close-account-reason" value={reason} onChange={(e) => onReasonChange(e.target.value as RescissionReason)} className="w-full rounded-lg border border-telemetry-border/30 bg-telemetry-elevated px-3 py-2 text-telemetry-text-primary">
          <option value="NOT_USING">Não usamos mais</option>
          <option value="MIGRATING">Migrando para outra plataforma</option>
          <option value="IPCA_DISAGREEMENT" disabled={!preview?.ipcaExemptEligible}>Discordância de reajuste {preview?.ipcaExemptEligible ? '(Isento de multa)' : '(Sem reajuste ativo)'}</option>
          <option value="OTHER">Outro</option>
        </select>
      </div>
    );
  }
  if (step === 2) {
    return (
      <div className="space-y-2 text-xs text-telemetry-text-muted">
        <p className="text-telemetry-alert font-semibold">Impacto no clube, treinadores e atletas:</p>
        <ul className="list-disc pl-4 space-y-1">
          <li>{preview?.coachesCount ?? 0} treinador(es) e {preview?.athletesCount ?? 0} atleta(s) vinculados perderão acesso após a confirmação do suporte.</li>
          <li>A assinatura permanece ativa até a confirmação. Após a confirmação, a conta será suspensa.</li>
          {showFee && preview && <li className="text-telemetry-error font-semibold">Multa rescisória de plano anual (20%): R$ {preview.estimatedFee.toFixed(2)}.</li>}
          {reason === 'IPCA_DISAGREEMENT' && preview?.ipcaExemptEligible && <li className="text-telemetry-volt">Multa isenta por discordância dentro da janela de reajuste IPCA.</li>}
        </ul>
      </div>
    );
  }
  return (
    <div className="space-y-2 text-xs">
      <p className="text-telemetry-text-muted">Digite <strong className="text-telemetry-text-primary">{clubName}</strong> para confirmar:</p>
      <input type="text" value={confirmText} onChange={(e) => onConfirmTextChange(e.target.value)} placeholder={clubName} className="w-full rounded-lg border border-telemetry-border/30 bg-telemetry-elevated px-3 py-2 text-telemetry-text-primary" />
    </div>
  );
}
