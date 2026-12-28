'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/modal';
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
    `py-2.5 px-3 rounded-xl border text-center text-sm font-bold ${active ? 'border-telemetry-volt bg-telemetry-volt/15 text-telemetry-volt' : 'border-telemetry-blue-light/40 bg-telemetry-blue/10 text-telemetry-blue-light/80'}`;

  return (
    <Modal open={isOpen} onClose={onClose} title="Quem começa sacando o segundo game?" size="md" zIndexClassName="z-[2100]">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2.5" aria-label="Dupla sacadora definida pela regra ITF">
          <div className={pillCls(servingSide === 'player1')}>Dupla 1</div>
          <div className={pillCls(servingSide === 'player2')}>Dupla 2</div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className={`p-3 rounded-xl border border-telemetry-volt/30 bg-telemetry-elevated/40 space-y-2 ${servingSide === 'player2' ? 'sm:order-2' : 'sm:order-1'}`}>
            <span className="text-xs font-bold text-telemetry-volt block">Quem começa sacando na {teamName}?</span>
            <div className="flex flex-col gap-1.5">
              {[player1, player2].map((pl) => (
                <button key={pl.id} type="button" disabled={isSubmitting} onClick={() => setSelectedServer(pl.id)}
                  className={`py-2 px-3 rounded-lg text-xs text-left transition-colors ${selectedServer === pl.id ? 'bg-telemetry-volt text-telemetry-base font-bold' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'}`}>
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
                  className={`py-2 px-3 rounded-lg text-xs text-left transition-colors ${selectedReceiver === pl.id ? 'bg-telemetry-blue text-white font-bold' : 'bg-telemetry-elevated text-telemetry-text-muted hover:text-telemetry-text-primary'}`}>
                  {abbreviatePlayerName(pl.name)}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button type="button" onClick={handleConfirm} disabled={isSubmitting}
          className="w-full py-2.5 rounded-xl bg-telemetry-blue hover:opacity-90 text-white text-sm font-bold transition-opacity disabled:opacity-50">
          {isSubmitting ? 'Salvando...' : 'Confirmar'}
        </button>
      </div>
    </Modal>
  );
}
