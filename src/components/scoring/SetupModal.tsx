'use client';

import { Modal } from '@/components/ui/modal';
import { SetupModalDoubles } from './setup-modal-doubles';

interface Player {
  id: string;
  name: string;
}

interface SetupModalProps {
  player1: Player;
  player2: Player;
  player1Partner?: Player | null;
  player2Partner?: Player | null;
  onSelectServer: (playerId: string) => void;
  loading?: boolean;
}

export function SetupModal({
  player1,
  player2,
  player1Partner,
  player2Partner,
  onSelectServer,
  loading,
}: SetupModalProps) {
  const isDoubles = Boolean(player1Partner && player2Partner);

  return (
    <Modal
      open
      onClose={() => undefined}
      showCloseButton={false}
      closeOnBackdrop={false}
      closeOnEscape={false}
      size={isDoubles ? 'md' : 'sm'}
      title="Quem saca primeiro?"
      subtitle={isDoubles ? 'Selecione quem fará o primeiro saque da partida' : 'Selecione o jogador que fará o primeiro saque'}
    >
      <div className="text-center">
        {isDoubles ? (
          <SetupModalDoubles
            player1={player1}
            player2={player2}
            player1Partner={player1Partner!}
            player2Partner={player2Partner!}
            onSelectServer={onSelectServer}
            loading={loading}
          />
        ) : (
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onSelectServer(player1.id)}
              disabled={loading}
              className="w-full py-4 px-4 bg-telemetry-elevated hover:bg-telemetry-active hover:border-telemetry-volt hover:text-telemetry-volt border border-telemetry-border/20 disabled:opacity-50 text-telemetry-text-primary font-bold rounded-xl text-lg transition-colors active:scale-[0.99]"
            >
              {player1.name}
            </button>
            <button
              type="button"
              onClick={() => onSelectServer(player2.id)}
              disabled={loading}
              className="w-full py-4 px-4 bg-telemetry-elevated hover:bg-telemetry-active hover:border-telemetry-volt hover:text-telemetry-volt border border-telemetry-border/20 disabled:opacity-50 text-telemetry-text-primary font-bold rounded-xl text-lg transition-colors active:scale-[0.99]"
            >
              {player2.name}
            </button>
          </div>
        )}

        {loading && (
          <div className="mt-4 flex items-center justify-center gap-2 text-telemetry-text-muted">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-telemetry-volt" />
            <span className="text-sm">Iniciando partida...</span>
          </div>
        )}
      </div>
    </Modal>
  );
}
