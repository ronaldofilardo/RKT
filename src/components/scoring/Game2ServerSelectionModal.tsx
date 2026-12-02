'use client';

import { useState, useEffect } from 'react';
import { abbreviatePlayerName } from './doubles-name-abbreviation.logic';

interface PlayerOption {
  id: string;
  name: string;
}

interface Game2ServerSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  servingSide: 'player1' | 'player2';
  teamName: string;
  player1: PlayerOption;
  player2: PlayerOption;
  receiverPlayer1: PlayerOption;
  receiverPlayer2: PlayerOption;
  currentServerId?: string | null;
  currentReceiverDeuceId?: string | null;
  onConfirm: (serverId: string, receiverDeuceId: string) => Promise<unknown> | void;
}

export function Game2ServerSelectionModal({
  isOpen, onClose, servingSide, teamName, player1, player2,
  receiverPlayer1, receiverPlayer2, currentServerId, currentReceiverDeuceId, onConfirm,
}: Game2ServerSelectionModalProps) {
  const [selectedServer, setSelectedServer] = useState(currentServerId || player1.id);
  const [selectedReceiver, setSelectedReceiver] = useState(currentReceiverDeuceId || receiverPlayer1.id);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSelectedServer(currentServerId || player1.id);
    setSelectedReceiver(currentReceiverDeuceId || receiverPlayer1.id);
  }, [currentServerId, currentReceiverDeuceId, player1.id, receiverPlayer1.id, isOpen]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onConfirm(selectedServer, selectedReceiver);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const pillCls = (active: boolean) =>
    `py-2.5 px-3 rounded-xl border text-center text-sm font-bold ${active ? 'border-green-400 bg-green-600/15 text-green-400' : 'border-telemetry-blue-light/40 bg-telemetry-blue/10 text-telemetry-blue-light/80'}`;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="game2-server-title" className="fixed inset-0 z-[2100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="bg-telemetry-card border border-white/10 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4">
        <h3 id="game2-server-title" className="text-base font-bold text-telemetry-text-primary text-center">
          Quem começa sacando o segundo game?
        </h3>
        <div className="grid grid-cols-2 gap-2.5" aria-label="Dupla sacadora definida pela regra ITF">
          <div className={pillCls(servingSide === 'player1')}>Dupla 1</div>
          <div className={pillCls(servingSide === 'player2')}>Dupla 2</div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className={`p-3 rounded-xl border border-green-500/30 bg-telemetry-elevated/40 space-y-2 ${servingSide === 'player2' ? 'sm:order-2' : 'sm:order-1'}`}>
            <span className="text-xs font-bold text-green-400 block">Quem começa sacando na {teamName}?</span>
            <div className="flex flex-col gap-1.5">
              {[player1, player2].map((pl) => (
                <button key={pl.id} type="button" disabled={isSubmitting} onClick={() => setSelectedServer(pl.id)}
                  className={`py-2 px-3 rounded-lg text-xs text-left transition-all ${selectedServer === pl.id ? 'bg-green-600 text-white font-bold' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-white'}`}>
                  {abbreviatePlayerName(pl.name)}
                </button>
              ))}
            </div>
          </div>
          <div className={`p-3 rounded-xl border border-telemetry-blue-light/30 bg-telemetry-elevated/40 space-y-2 ${servingSide === 'player2' ? 'sm:order-1' : 'sm:order-2'}`}>
            <span className="text-xs font-bold text-telemetry-blue-light block">Quem começa recebendo no deuce?</span>
            <div className="flex flex-col gap-1.5">
              {[receiverPlayer1, receiverPlayer2].map((pl) => (
                <button key={pl.id} type="button" disabled={isSubmitting} onClick={() => setSelectedReceiver(pl.id)}
                  className={`py-2 px-3 rounded-lg text-xs text-left transition-all ${selectedReceiver === pl.id ? 'bg-telemetry-blue text-white font-bold' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-white'}`}>
                  {abbreviatePlayerName(pl.name)}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button type="button" onClick={handleConfirm} disabled={isSubmitting}
          className="w-full py-2.5 rounded-xl bg-telemetry-blue hover:bg-telemetry-blue-light text-white text-sm font-bold transition-all disabled:opacity-50">
          {isSubmitting ? 'Salvando...' : 'Confirmar'}
        </button>
      </div>
    </div>
  );
}
