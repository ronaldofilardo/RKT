'use client';

import { useState } from 'react';
import { ClubCloseAccountModal } from './club-close-account-modal';

interface ClubCloseAccountSectionProps {
  clubName: string;
  closureStatus?: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
  closureRequestedAt?: string | null;
  onClosed: () => void;
}

/** Seção "Encerrar conta" abaixo de Gestores Adicionais em Dados do Clube. */
export function ClubCloseAccountSection({ clubName, closureStatus, closureRequestedAt, onClosed }: ClubCloseAccountSectionProps) {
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
          disabled={closureStatus === 'PENDING'}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-telemetry-error text-telemetry-base hover:opacity-90 shrink-0 cursor-pointer disabled:opacity-50"
        >
          {closureStatus === 'PENDING' ? 'Pedido em análise' : 'Encerrar conta'}
        </button>
      </div>

      {closedDone && (
        <div className="rounded-lg border border-telemetry-alert/35 bg-telemetry-alert/15 px-3 py-2 text-xs text-telemetry-text-primary">
          Pedido enviado ao suporte. O encerramento terá efeito após a confirmação pela Plataforma.
        </div>
      )}
      {closureStatus === 'PENDING' && (
        <div className="rounded-lg border border-telemetry-alert/35 bg-telemetry-alert/15 px-3 py-2 text-xs text-telemetry-text-primary">
          Pedido em análise pelo suporte desde {closureRequestedAt ? new Date(closureRequestedAt).toLocaleString('pt-BR') : 'data não informada'}.
          A assinatura permanece ativa até a confirmação. O suporte deve responder em até 5 dias úteis.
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
