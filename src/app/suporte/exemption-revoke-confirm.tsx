'use client';

import { useState } from 'react';
import type { ExemptionRevokeMode } from '@/core/billing/exemption-policy.types';

interface ExemptionRevokeConfirmProps {
  mode: ExemptionRevokeMode;
  busy: boolean;
  onConfirm: (revokeReason?: string) => void;
  onCancel: () => void;
}

export function ExemptionRevokeConfirm({ mode, busy, onConfirm, onCancel }: ExemptionRevokeConfirmProps) {
  const [reason, setReason] = useState('');
  const label = mode === 'END_OF_CYCLE' ? 'Confirmar encerramento no ciclo' : 'Confirmar desabilitação';

  return (
    <div className="mt-2 p-2.5 rounded-lg bg-telemetry-base border border-telemetry-border/30 space-y-2">
      <input
        type="text"
        maxLength={300}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Motivo do encerramento (opcional — fica registrado no histórico)"
        className="w-full px-2.5 py-1.5 rounded-lg bg-telemetry-card border border-telemetry-border/30 text-xs text-telemetry-text-primary placeholder:text-telemetry-text-muted"
      />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="px-2.5 py-1 text-[11px] rounded-lg text-telemetry-text-muted hover:text-telemetry-text-primary"
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onConfirm(reason.trim() || undefined)}
          className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-telemetry-error/20 border border-telemetry-error/40 text-telemetry-error hover:bg-telemetry-error/30 disabled:opacity-50"
        >
          {label}
        </button>
      </div>
    </div>
  );
}
