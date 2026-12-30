'use client';

import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { HelpFloatButton } from '@/components/help/help-float-button';
import { Tooltip } from '@/components/ui/tooltip';

export interface ActionBarMoreItemsProps {
  canEdit: boolean;
  serveStep: 'none' | 'second';
  commentDisabled: boolean;
  onComment?: () => void;
  onEditScore: () => void;
  onStats?: () => void;
  onTimeline?: () => void;
  canOpenTimeline?: boolean;
  timelineTooltip?: string;
  onSelect: (fn?: () => void) => () => void;
}

const ITEM_BTN = 'w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-telemetry-text-primary hover:bg-telemetry-active disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-left';

export function ActionBarMoreItems({
  canEdit, serveStep, commentDisabled, onComment, onEditScore, onStats, onTimeline, canOpenTimeline, timelineTooltip, onSelect,
}: ActionBarMoreItemsProps) {
  const editTooltip = serveStep === 'second'
    ? 'Finalize a anotação do 2º saque antes de editar o placar'
    : 'Corrigir placar';

  return (
    <div id="scoring-more-menu" className="absolute bottom-full right-0 mb-1.5 z-30 min-w-[196px] rounded-xl bg-telemetry-card border border-telemetry-border/20 shadow-xl p-1.5 flex flex-col gap-1">
      {canEdit && (
        <button type="button" data-testid="edit-score-button" title={editTooltip} disabled={serveStep === 'second'} onClick={onSelect(onEditScore)} className={ITEM_BTN}>
          <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          <span>Corrigir placar</span>
        </button>
      )}
      {onTimeline && (
        <Tooltip content={timelineTooltip ?? 'Ver timeline da partida'} align="end">
          <button type="button" data-testid="timeline-button" disabled={canOpenTimeline === false} onClick={canOpenTimeline !== false ? onSelect(onTimeline) : undefined} className={ITEM_BTN}>
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span>Ver timeline da partida</span>
          </button>
        </Tooltip>
      )}
      {onComment && (
        <button type="button" disabled={commentDisabled} onClick={onSelect(onComment)} className={ITEM_BTN}>
          <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h8m-8 4h5m-9 6l2.5-3H19a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v9a2 2 0 002 2h1v3z" /></svg>
          <span>Adicionar comentário</span>
        </button>
      )}
      {onStats && (
        <button type="button" onClick={onSelect(onStats)} className={ITEM_BTN}>
          <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
          <span>Ver estatísticas</span>
        </button>
      )}
      <div className="border-t border-telemetry-border/15 pt-1 mt-0.5 flex items-center justify-between gap-1">
        <Tooltip content="Alternar tema claro ou escuro" align="start">
          <ThemeToggleButton className="!min-h-[34px] !min-w-[34px] !p-1 !text-xs" />
        </Tooltip>
        <HelpFloatButton variant="inline" />
      </div>
    </div>
  );
}
