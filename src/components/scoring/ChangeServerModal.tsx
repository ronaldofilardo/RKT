'use client';

import { useState, useEffect } from 'react';
import type { MatchData } from '@/hooks/useScoringHandlers.types';
import { ChangeServerModalHeader } from './change-server-modal-header';
import { ChangeServerModalBody } from './change-server-modal-body';
import { ChangeServerModalFooter } from './change-server-modal-footer';

interface ChangeServerModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: MatchData;
  activeServerId?: string | null;
  onSelectServer: (serverId: string) => Promise<{ success?: boolean } | unknown> | void;
}

export function ChangeServerModal({
  isOpen,
  onClose,
  match,
  activeServerId,
  onSelectServer,
}: ChangeServerModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedServerId, setSelectedServerId] = useState<string | null>(activeServerId ?? null);
  const isDoubles = match.matchType === 'DOUBLES';

  useEffect(() => {
    if (isOpen) setSelectedServerId(activeServerId ?? null);
  }, [isOpen, activeServerId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  const handleSelect = async (serverId: string) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await onSelectServer(serverId);
      const failed = typeof result === 'object' && result !== null && 'success' in result && (result as { success?: boolean }).success === false;
      if (!failed) onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  let confirmSinglesHandler: (() => void) | undefined;
  if (!isDoubles) {
    const rawServerSide =
      match.scoreState && typeof match.scoreState === 'object' && 'server' in match.scoreState
        ? (match.scoreState as { server?: string }).server
        : undefined;
    const currentServerId = activeServerId ?? (rawServerSide === 'player2' ? match.player2.id : match.player1.id);
    const adversary = currentServerId === match.player1.id ? match.player2 : match.player1;
    confirmSinglesHandler = () => handleSelect(adversary.id);
  }

  if (!isOpen) return null;

  const canConfirmDoubles = Boolean(selectedServerId && selectedServerId !== activeServerId);
  const modalClass = isDoubles ? 'max-w-md' : 'max-w-sm';

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="change-server-modal-title" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`bg-telemetry-card border border-white/10 rounded-2xl p-5 ${modalClass} w-full shadow-2xl ${isDoubles ? 'space-y-4' : 'text-center space-y-4'}`}>
        <ChangeServerModalHeader isDoubles={isDoubles} match={match} activeServerId={activeServerId} />
        <ChangeServerModalBody
          isDoubles={isDoubles}
          match={match}
          selectedServerId={selectedServerId}
          isSubmitting={isSubmitting}
          onSelectServer={setSelectedServerId}
        />
        <ChangeServerModalFooter
          isDoubles={isDoubles}
          isSubmitting={isSubmitting}
          onClose={onClose}
          onConfirmSingles={confirmSinglesHandler}
          canConfirmDoubles={canConfirmDoubles}
          onConfirmDoubles={() => { if (selectedServerId) void handleSelect(selectedServerId); }}
        />
      </div>
    </div>
  );
}