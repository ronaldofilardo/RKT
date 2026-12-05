'use client';

import { Fragment, useState } from 'react';
import type { ClubMatchItem } from './types';
import { ClubMatchActionButtons } from './club-match-action-buttons';
import { ClubMatchViewLinks } from './club-match-view-links';
import { ClubMatchDeleteRequestModal } from './club-match-delete-request-modal';

export interface ActionsCellProps {
  match: ClubMatchItem;
  isReadOnly?: boolean;
  hasDesignated: boolean;
  matchTitle: string;
  isCreator: boolean;
  isManager: boolean;
  canAnnotate?: boolean;
  isAnnotateInProgress?: boolean;
  openLive: boolean;
  floating?: { open: (matchId: string, title: string) => void } | null;
  onAssign?: (match: ClubMatchItem) => void;
  onAnnotate?: (match: ClubMatchItem) => void;
  onDelete?: (match: ClubMatchItem) => void;
  onRequestDelete?: (match: ClubMatchItem, reason?: string) => void;
  onEditInfo?: (match: ClubMatchItem) => void;
}

export function ClubMatchActionsCell({
  match: m, isReadOnly = false, hasDesignated, matchTitle, isCreator, isManager,
  canAnnotate, isAnnotateInProgress, openLive, floating,
  onAssign, onAnnotate, onDelete, onRequestDelete, onEditInfo,
}: ActionsCellProps) {
  const [showDeleteRequestModal, setShowDeleteRequestModal] = useState(false);

  const confirmDeleteRequest = (match: ClubMatchItem, reason?: string) => {
    onRequestDelete?.(match, reason);
    setShowDeleteRequestModal(false);
  };

  return (
    <Fragment>
      <td className="px-3 py-2.5 text-sm text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1">
          <ClubMatchActionButtons
            match={m} isReadOnly={isReadOnly} hasDesignated={hasDesignated} isCreator={isCreator} isManager={isManager}
            canAnnotate={canAnnotate} isAnnotateInProgress={isAnnotateInProgress}
            onAssign={onAssign} onAnnotate={onAnnotate} onDelete={onDelete} onEditInfo={onEditInfo}
            onOpenDeleteRequest={onRequestDelete ? () => setShowDeleteRequestModal(true) : undefined}
          />
          <ClubMatchViewLinks match={m} matchTitle={matchTitle} openLive={openLive} floating={floating} />
        </div>
      </td>

      <ClubMatchDeleteRequestModal
        isOpen={showDeleteRequestModal} match={m}
        onClose={() => setShowDeleteRequestModal(false)} onConfirm={confirmDeleteRequest}
      />
    </Fragment>
  );
}
