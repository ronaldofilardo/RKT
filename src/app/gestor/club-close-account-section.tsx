'use client';

import { useState } from 'react';
import { ClubCloseAccountModal } from './club-close-account-modal';

interface ClubCloseAccountSectionProps {
  clubName: string;
  onClosed: () => void;
}

/** Seção "Encerrar conta" abaixo de Gestores Adicionais em Dados do Clube. */
export function ClubCloseAccountSection({ clubName, onClosed }: ClubCloseAccountSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [closedDone, setClosedDone] = useState(false);

  return (
    <section className="rounded-xl border border-telemetry-error/30 bg-telemetry-error/5 p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-telemetry-text-primary">Encerrar conta</h2>
          <p className="text-sm text-telemetry-text-muted">
            Solicite o encerramento da assinatura do clube. Treinadores e atletas vinculados serão impactados.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-telemetry-error text-white hover:bg-telemetry-error/90 shrink-0 cursor-pointer"
        >
          Encerrar conta
        </button>
      </div>

      {closedDone && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          Conta em processo de encerramento. Os dados permanecerão disponíveis em modo consulta conforme prazo contratual.
        </div>
      )}

      {modalOpen && (
        <ClubCloseAccountModal
          clubName={clubName}
          onClose={() => setModalOpen(false)}
          onConfirmed={() => {
            setModalOpen(false);
            setClosedDone(true);
            onClosed();
          }}
        />
      )}
    </section>
  );
}
