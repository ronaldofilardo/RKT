'use client';

import { ConfirmAlertDialog } from '@/components/ConfirmAlertDialog';
import type { TrainingCenter } from './types';

export interface ClosurePendingState {
  ct: TrainingCenter;
  decision: 'CONFIRM' | 'REJECT';
}

interface SuporteClosureDialogProps {
  pending: ClosurePendingState | null;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function SuporteClosureDialog({ pending, loading, onConfirm, onCancel }: SuporteClosureDialogProps) {
  const isConfirm = pending?.decision === 'CONFIRM';
  const description = pending
    ? isConfirm
      ? `Confirmar o encerramento da academia ${pending.ct.name}? Gestor, treinadores e atletas perderão acesso.`
      : `Recusar o pedido de encerramento da academia ${pending.ct.name}?`
    : undefined;

  return (
    <ConfirmAlertDialog
      open={Boolean(pending)}
      title={isConfirm ? 'Confirmar encerramento' : 'Recusar encerramento'}
      description={description}
      confirmLabel={isConfirm ? 'Encerrar academia' : 'Recusar pedido'}
      variant={isConfirm ? 'danger' : 'default'}
      loading={loading}
      loadingLabel="Processando..."
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
