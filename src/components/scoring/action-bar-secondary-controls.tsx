import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { HelpFloatButton } from '@/components/help/help-float-button';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionBarIconButton } from './action-bar-icon-button';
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

const BTN_CLASS = 'min-h-[36px] min-w-[30px] sm:min-h-[36px] sm:min-w-[34px] flex items-center justify-center bg-telemetry-elevated border border-telemetry-border/15 p-0.5 rounded-md hover:bg-telemetry-active active:scale-[0.97] disabled:opacity-40 transition-colors text-[11px] sm:text-xs cursor-pointer';

export function ActionSecondaryControls({
  canEdit, serveStep, commentDisabled, onComment, onEditScore, onStats, onShare, onClose, onTimeline, canOpenTimeline, timelineTooltip, canShare,
}: ActionSecondaryControlsProps) {
  const editTooltip = serveStep === 'second'
    ? 'Finalize a anotação do 2º saque antes de editar o placar'
    : 'Corrigir placar';
  const shareTooltip = canShare === false
    ? 'Apenas o criador ou anotador pode compartilhar transmissão'
    : 'Compartilhar partida';

  return (
    <div className="flex flex-wrap items-center justify-end gap-1 sm:gap-1.5 p-0.5 rounded-md bg-white/[0.03] border border-telemetry-border/15 min-w-0">
      <Tooltip content="Alternar tema claro ou escuro" align="end">
        <ThemeToggleButton className="!min-h-[36px] !min-w-[30px] sm:!min-h-[36px] sm:!min-w-[34px] !p-0.5 !text-[11px] sm:!text-xs" />
      </Tooltip>
      <HelpFloatButton variant="inline" />
      {onComment && (
        <ActionBarIconButton label="Adicionar comentário" onClick={onComment} disabled={commentDisabled} className={BTN_CLASS}>
          <svg className="w-3.5 h-3.5 text-telemetry-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h8m-8 4h5m-9 6l2.5-3H19a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v9a2 2 0 002 2h1v3z" /></svg>
        </ActionBarIconButton>
      )}
      {canEdit && (
        <ActionBarIconButton
          testId="edit-score-button" label="Corrigir placar" tooltip={editTooltip}
          onClick={onEditScore} disabled={serveStep === 'second'} className={BTN_CLASS}
        >
          <span aria-hidden="true">✏️</span><span className="sr-only">Corrigir</span>
        </ActionBarIconButton>
      )}
      {onStats && (
        <ActionBarIconButton label="Ver estatísticas" onClick={onStats} className={BTN_CLASS}>
          <span aria-hidden="true">📊</span>
        </ActionBarIconButton>
      )}
      {onTimeline && (
        <ActionBarIconButton
          testId="timeline-button" label="Ver timeline da partida" tooltip={timelineTooltip ?? 'Ver timeline da partida'}
          onClick={canOpenTimeline !== false ? onTimeline : undefined} disabled={canOpenTimeline === false}
          className={`${BTN_CLASS} ${canOpenTimeline === false ? '!opacity-30 cursor-not-allowed hover:!bg-telemetry-elevated' : ''}`}
        >
          <svg className="w-3.5 h-3.5 text-telemetry-text-muted hover:text-telemetry-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </ActionBarIconButton>
      )}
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
    </div>
  );
}
