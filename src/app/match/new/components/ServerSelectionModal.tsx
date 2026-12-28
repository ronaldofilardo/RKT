'use client';

import { Modal } from '@/components/ui/modal';

/** Fronteira mínima consumida pelo modal: apenas identificação do jogador. */
export interface SelectablePlayer {
  id?: string;
  name: string;
}

interface ServerSelectionModalProps {
  isOpen: boolean;
  selectedP1: SelectablePlayer | null;
  selectedP2: SelectablePlayer | null;
  startingMatch: boolean;
  onSelectServer: (serverId: string) => void;
  onClose: () => void;
}

export function ServerSelectionModal({
  isOpen,
  selectedP1,
  selectedP2,
  startingMatch,
  onSelectServer,
  onClose,
}: ServerSelectionModalProps) {
  if (!isOpen || !selectedP1 || !selectedP2) return null;

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Quem saca primeiro?"
      subtitle="Toque no jogador que começa sacando"
      size="sm"
    >
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => { if (selectedP1.id) onSelectServer(selectedP1.id); }}
          disabled={startingMatch || !selectedP1.id}
          className="w-full py-4 px-4 bg-telemetry-blue hover:opacity-90 disabled:opacity-50 text-white font-bold rounded-xl text-lg transition-opacity active:scale-[0.99]"
        >
          {selectedP1.name}
        </button>
        <button
          type="button"
          onClick={() => { if (selectedP2.id) onSelectServer(selectedP2.id); }}
          disabled={startingMatch || !selectedP2.id}
          className="w-full py-4 px-4 bg-telemetry-volt/15 border border-telemetry-volt/40 hover:bg-telemetry-volt/25 disabled:opacity-50 text-telemetry-volt font-bold rounded-xl text-lg transition-colors active:scale-[0.99]"
        >
          {selectedP2.name}
        </button>
      </div>
      {startingMatch && (
        <div className="mt-4 flex items-center justify-center gap-2 text-telemetry-text-muted">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-telemetry-blue" />
          <span className="text-sm">Iniciando partida...</span>
        </div>
      )}
    </Modal>
  );
}
