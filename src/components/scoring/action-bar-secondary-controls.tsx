import { ActionBarIconButton } from './action-bar-icon-button';
import { ActionBarMoreMenu } from './action-bar-more-menu';
import { ShareIcon } from './share-spectate.icons';

interface ActionSecondaryControlsProps {
  canEdit: boolean;
  serveStep: 'none' | 'second';
  commentDisabled: boolean;
  onComment?: () => void;
  onEditScore: () => void;
  onStats?: () => void;
  onShare?: () => void;
  onClose?: () => void;
  onTimeline?: () => void;
  canOpenTimeline?: boolean;
  timelineTooltip?: string;
  canShare?: boolean;
}

const BTN_CLASS = 'min-h-[34px] min-w-[29px] sm:min-h-[34px] sm:min-w-[30px] flex items-center justify-center bg-telemetry-elevated border border-telemetry-border/15 p-0.5 rounded-md hover:bg-telemetry-active active:scale-[0.97] disabled:opacity-40 transition-colors text-[11px] sm:text-xs cursor-pointer';

export function ActionSecondaryControls({
  canEdit, serveStep, commentDisabled, onComment, onEditScore, onStats, onShare, onClose, onTimeline, canOpenTimeline, timelineTooltip, canShare,
}: ActionSecondaryControlsProps) {
  const shareTooltip = canShare === false
    ? 'Apenas o criador ou anotador pode compartilhar transmissão'
    : 'Compartilhar partida';

  return (
    <div className="flex items-center justify-end gap-1 p-0.5 rounded-md bg-white/[0.03] border border-telemetry-border/15 min-w-0">
      {onShare && (
        <ActionBarIconButton
          label="Compartilhar partida" tooltip={shareTooltip}
          onClick={canShare !== false ? onShare : undefined} disabled={canShare === false}
          className={`${BTN_CLASS} ${canShare === false ? '!opacity-30 cursor-not-allowed hover:!bg-telemetry-elevated' : ''}`}
        >
          <ShareIcon className="w-3.5 h-3.5 text-telemetry-text-muted hover:text-telemetry-text-primary" />
        </ActionBarIconButton>
      )}
      {onClose && (
        <ActionBarIconButton
          label="Sair da partida" onClick={onClose}
          className={`${BTN_CLASS} text-telemetry-error dark:text-red-300 hover:bg-telemetry-error/10`}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </ActionBarIconButton>
      )}
      <ActionBarMoreMenu
        canEdit={canEdit} serveStep={serveStep} commentDisabled={commentDisabled}
        onComment={onComment} onEditScore={onEditScore} onStats={onStats}
        onTimeline={onTimeline} canOpenTimeline={canOpenTimeline} timelineTooltip={timelineTooltip}
      />
    </div>
  );
}
