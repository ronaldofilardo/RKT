'use client';

import { Fragment, useState } from 'react';
import type { ClubMatchItem } from './types';
import { ClubMatchActionButtons } from './club-match-action-buttons';
import { ClubMatchDeleteRequestModal } from './club-match-delete-request-modal';

export interface ActionsCellProps {
  match: ClubMatchItem;
  isReadOnly?: boolean;
  hasDesignated: boolean;
  isCreator: boolean;
  isManager: boolean;
  isClubOwned?: boolean;
  isPrivateOrCircle?: boolean;
  canAnnotate?: boolean;
  isAnnotateInProgress?: boolean;
  canFinish?: boolean;
  onAssign?: (match: ClubMatchItem) => void;
  onAnnotate?: (match: ClubMatchItem) => void;
  onFinish?: (match: ClubMatchItem) => void;
  onDelete?: (match: ClubMatchItem) => void;
  onRequestDelete?: (match: ClubMatchItem, reason?: string) => void;
  onEditInfo?: (match: ClubMatchItem) => void;
}

export function ClubMatchActionsCell({
  match: m, isReadOnly = false, hasDesignated, isCreator, isManager, isClubOwned, isPrivateOrCircle,
  canAnnotate, isAnnotateInProgress, canFinish,
  onAssign, onAnnotate, onFinish, onDelete, onRequestDelete, onEditInfo,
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
            match={m} isReadOnly={isReadOnly} hasDesignated={hasDesignated} isCreator={isCreator} isManager={isManager} isClubOwned={isClubOwned} isPrivateOrCircle={isPrivateOrCircle}
            canAnnotate={canAnnotate} isAnnotateInProgress={isAnnotateInProgress} canFinish={canFinish}
            onAssign={onAssign} onAnnotate={onAnnotate} onFinish={onFinish} onDelete={onDelete} onEditInfo={onEditInfo}
            onOpenDeleteRequest={onRequestDelete ? () => setShowDeleteRequestModal(true) : undefined}
          />
        </div>
      </td>

      <ClubMatchDeleteRequestModal
        isOpen={showDeleteRequestModal} match={m}
        onClose={() => setShowDeleteRequestModal(false)} onConfirm={confirmDeleteRequest}
      />
    </Fragment>
  );
}
