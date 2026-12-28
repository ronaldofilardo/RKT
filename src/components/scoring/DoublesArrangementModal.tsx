'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/modal';
import type { DoublesArrangementModalProps } from './doubles-arrangement-modal.types';
import { DoublesInitialFormationBody } from './doubles-initial-formation-body';
import { useDoublesArrangement } from './use-doubles-arrangement';

export type { DoublesArrangementModalProps } from './doubles-arrangement-modal.types';

export function DoublesArrangementModal({
  isOpen, onClose, onConfirm, player1, player1Partner, player2, player2Partner,
  currentArrangement, currentSetIndex = 1, defaultServingSide = 'player1',
}: DoublesArrangementModalProps) {
  const [servingSide, setServingSide] = useState<'player1' | 'player2'>(defaultServingSide);
  useEffect(() => {
    setServingSide(defaultServingSide);
  }, [defaultServingSide, currentSetIndex, isOpen]);

  const {
    p1Server, setP1Server, p2Server, setP2Server,
    p1Receiver, setP1Receiver, p2Receiver, setP2Receiver,
    isSubmitting, handleConfirm,
  } = useDoublesArrangement({
    onConfirm: async (arr) => {
      const serverId = servingSide === 'player1' ? arr.serveOrder.player1[0] : arr.serveOrder.player2[0];
      await onConfirm(arr, serverId);
    },
    onClose, player1, player1Partner, player2, player2Partner, currentArrangement,
  });

  if (!isOpen) return null;

  const isP1Serving = servingSide === 'player1';

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Formação Inicial de Duplas"
      subtitle={`Defina quem saca no primeiro game do início do ${currentSetIndex + 1}º set.`}
      size="md"
      zIndexClassName="z-[2100]"
    >
      <div className="space-y-4">
        <DoublesInitialFormationBody
          servingSide={servingSide}
          onServingSideChange={setServingSide}
          p1={player1}
          p1Partner={player1Partner}
          p2={player2}
          p2Partner={player2Partner}
          activeServerId={isP1Serving ? p1Server : p2Server}
          onSelectServer={isP1Serving ? setP1Server : setP2Server}
          activeReceiverDeuceId={isP1Serving ? p2Receiver : p1Receiver}
          onSelectReceiverDeuce={isP1Serving ? setP2Receiver : setP1Receiver}
        />

        <div className="pt-3 border-t border-telemetry-border/15 flex items-center justify-end gap-2.5">
          <button
            type="button" onClick={onClose} disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold rounded-xl border border-telemetry-border/20 bg-telemetry-elevated hover:bg-telemetry-active text-telemetry-text-muted hover:text-telemetry-text-primary transition-colors"
          >
            Manter Como Está
          </button>
          <button
            type="button" onClick={handleConfirm} disabled={isSubmitting}
            className="flex-1 sm:flex-none px-5 py-2 text-xs font-bold rounded-xl bg-telemetry-blue hover:opacity-90 text-white shadow-sm transition-opacity active:scale-[0.99]"
          >
            {isSubmitting ? 'Salvando...' : 'Confirmar Formação'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
