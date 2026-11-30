'use client';

import { useState, useEffect } from 'react';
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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="doubles-arrangement-title"
      className="fixed inset-0 z-[2100] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in"
    >
      <div className="bg-telemetry-card border border-white/15 rounded-2xl w-full max-w-md shadow-2xl flex flex-col max-h-[92vh] overflow-hidden text-telemetry-text-primary">
        <div className="px-5 py-4 border-b border-white/10 bg-white/[0.03] text-center">
          <h2 id="doubles-arrangement-title" className="text-base font-bold text-white">
            Formação Inicial de Duplas
          </h2>
          <p className="text-xs text-telemetry-text-muted mt-1">
            Defina quem saca no primeiro game do início do {currentSetIndex + 1}º set.
          </p>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto">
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
        </div>

        <div className="px-5 py-3.5 border-t border-white/10 bg-white/[0.02] flex items-center justify-end gap-2.5">
          <button
            type="button" onClick={onClose} disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-telemetry-text-muted transition-colors"
          >
            Manter Como Está
          </button>
          <button
            type="button" onClick={handleConfirm} disabled={isSubmitting}
            className="flex-1 sm:flex-none px-5 py-2 text-xs font-bold rounded-xl bg-telemetry-blue hover:bg-telemetry-blue-light text-white shadow-md shadow-telemetry-blue/20 transition-all active:scale-[0.98]"
          >
            {isSubmitting ? 'Salvando...' : 'Confirmar Formação'}
          </button>
        </div>
      </div>
    </div>
  );
}
