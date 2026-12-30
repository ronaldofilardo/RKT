import { Tooltip } from '@/components/ui/tooltip';
import { ActionSecondaryControls } from './action-bar-secondary-controls';
import { PiqueToggleButton } from './pique-toggle-button';

export function ActionFooter({
  canUndo,
  canEdit,
  onVoltar,
  serveStep,
  onFontSmaller: _onFontSmaller,
  onFontBigger: _onFontBigger,
  onEditScore,
  onComment,
  onStats,
  fontScale: _fontScale,
  disabled,
  processing,
  aceDetailsEnabled: _aceDetailsEnabled,
  onAceDetailsToggle: _onAceDetailsToggle,
  dfDetailsEnabled: _dfDetailsEnabled,
  onDfDetailsToggle: _onDfDetailsToggle,
  onShare,
  onClose,
  onTimeline,
  canOpenTimeline,
  timelineTooltip,
  canShare,
  piqueEnabled,
  onPiqueToggle,
}: {
  canUndo: boolean;
  canEdit: boolean;
  onVoltar: (serveStep: 'none' | 'second') => void;
  serveStep: 'none' | 'second';
  onFontSmaller?: () => void;
  onFontBigger?: () => void;
  onEditScore: () => void;
  onComment?: () => void;
  onStats?: () => void;
  onShare?: () => void;
  onClose?: () => void;
  onTimeline?: () => void;
  canOpenTimeline?: boolean;
  timelineTooltip?: string;
  canShare?: boolean;
  fontScale?: number;
  disabled: boolean;
  processing?: boolean;
  aceDetailsEnabled?: boolean;
  onAceDetailsToggle?: () => void;
  dfDetailsEnabled?: boolean;
  onDfDetailsToggle?: () => void;
  piqueEnabled?: boolean;
  onPiqueToggle?: () => void;
}) {
  const commentDisabled = Boolean(disabled);
  const undoTooltip = 'Desfazer último ponto ou ação';
  return (
    <div className="flex flex-wrap items-center justify-between gap-1.5 gap-y-1 sm:gap-3 text-telemetry-text-primary min-w-0">
      <div className="flex items-center flex-shrink-0">
        <Tooltip content={undoTooltip} align="start">
          <button
            type="button"
            data-compact="true"
            data-testid="undo-button"
            title={undoTooltip}
            onClick={() => onVoltar(serveStep)}
            disabled={!canUndo || disabled}
            aria-busy={processing || undefined}
            className="text-[11px] sm:text-xs font-semibold bg-telemetry-elevated border border-telemetry-border/20 px-2 sm:px-2.5 py-0.5 rounded-lg hover:bg-telemetry-active active:scale-[0.97] disabled:opacity-40 min-h-[36px] flex items-center gap-1 transition-colors shadow-sm select-none whitespace-nowrap cursor-pointer"
          >
            ↩ Voltar
          </button>
        </Tooltip>
      </div>

      <div className="flex items-center gap-1.5 min-w-0 max-w-full">
        <PiqueToggleButton piqueEnabled={piqueEnabled} onPiqueToggle={onPiqueToggle} disabled={disabled} />
        <ActionSecondaryControls
          canEdit={canEdit}
          serveStep={serveStep}
          commentDisabled={commentDisabled}
          onComment={onComment}
          onEditScore={onEditScore}
          onStats={onStats}
          onShare={onShare}
          onClose={onClose}
          onTimeline={onTimeline}
          canOpenTimeline={canOpenTimeline}
          timelineTooltip={timelineTooltip}
          canShare={canShare}
        />
      </div>
    </div>
  );
}
