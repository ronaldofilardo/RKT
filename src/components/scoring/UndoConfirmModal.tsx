'use client';

import { Modal } from '@/components/ui/modal';

interface UndoConfirmModalProps {
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  pointDescription?: string;
}

export function UndoConfirmModal({ onConfirm, onCancel, loading, pointDescription }: UndoConfirmModalProps) {
  return (
    <Modal open onClose={onCancel} title="Desfazer ponto?" subtitle={pointDescription} size="sm">
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} disabled={loading}
          className="flex-1 py-3 px-4 bg-telemetry-elevated hover:bg-telemetry-active border border-telemetry-border/20 text-telemetry-text-primary font-semibold rounded-xl transition-colors">
          Cancelar
        </button>
        <button type="button" onClick={onConfirm} disabled={loading}
          className="flex-1 py-3 px-4 bg-telemetry-alert hover:opacity-90 disabled:opacity-50 text-telemetry-base font-semibold rounded-xl transition-opacity">
          {loading ? 'Desfazendo...' : 'Desfazer'}
        </button>
      </div>
    </Modal>
  );
}
