'use client';

import React from 'react';
import { Modal } from '@/components/ui/modal';
import { ShareSpectateCreateSection } from './ShareSpectateCreateSection';
import { ShareSpectateCreatedSection } from './ShareSpectateCreatedSection';
import { ShareSpectateWatchersList } from './ShareSpectateWatchersList';
import { useShareSpectateModal } from './useShareSpectateModal';

export interface ShareSpectateModalProps {
  matchId: string;
  isOpen: boolean;
  onClose: () => void;
  matchContext?: string;
}

export function ShareSpectateModal({
  matchId,
  isOpen,
  onClose,
  matchContext,
}: ShareSpectateModalProps) {
  const {
    label,
    setLabel,
    createdUrl,
    loading,
    createError,
    revoking,
    copied,
    spectators,
    createLink,
    revokeLink,
    removeSpectator,
    copyLink,
  } = useShareSpectateModal(matchId, isOpen);

  if (!isOpen) return null;

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={createdUrl ? 'Convite criado' : 'Compartilhar partida'}
      size="sm"
    >
      <div className="flex flex-col gap-3">
        {!createdUrl ? (
          <ShareSpectateCreateSection
            matchContext={matchContext}
            label={label}
            loading={loading}
            error={createError}
            onLabelChange={setLabel}
            onSubmit={createLink}
          />
        ) : (
          <>
            <ShareSpectateCreatedSection
              url={createdUrl}
              copied={copied}
              onCopy={copyLink}
            />
            <ShareSpectateWatchersList
              spectators={spectators}
              onRemoveSpectator={removeSpectator}
              onRevokeLink={revokeLink}
              onCopyLink={copyLink}
              revoking={revoking}
            />
          </>
        )}
      </div>
    </Modal>
  );
}
