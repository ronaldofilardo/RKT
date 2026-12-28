'use client';

import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';

interface MatchPointConfirmModalProps {
  winnerName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function MatchPointConfirmModal({ winnerName, onConfirm, onCancel }: MatchPointConfirmModalProps) {
  return (
    <ConfirmAlertDialog
      open
      title="Ponto da Partida (Match Point)"
      description={
        <>
          Confirmar o ponto da vitória para{' '}
          <strong className="text-telemetry-volt">{winnerName}</strong>? Após gravar o ponto final,
          a partida será encerrada.
        </>
      }
      confirmLabel="Confirmar"
      cancelLabel="Cancelar"
      variant="default"
      zIndexClass="z-[2100]"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
