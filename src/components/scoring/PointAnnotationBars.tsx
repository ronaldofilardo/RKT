'use client';

import { HowPointEndedBar } from './HowPointEndedBar';
import { WhereWinnerBar } from './WhereWinnerBar';
import { ServeInlineRow } from './point-annotation-panels';
import { PointAnnotationCancelRow } from './point-annotation-cancel-row';
import type { HowPointEnded, WhereWinner } from './usePointAnnotationFlow';

export interface PointAnnotationBarsProps {
  isDoubles?: boolean;
  isSelectWinner: boolean;
  howEnded: HowPointEnded | null;
  whereWinner: WhereWinner | null;
  hasFirstServeError: boolean;
  disabled?: boolean;
  isProcessing?: boolean;
  openServeAction?: 'ace' | 'out' | 'net' | null;
  aceDetailsEnabled?: boolean;
  dfDetailsEnabled?: boolean;
  detailsDisabled?: boolean;
  onAceDetailsToggle?: () => void;
  onDfDetailsToggle?: () => void;
  onSelectHowEnded: (option: HowPointEnded) => void;
  onSelectFault: (type: 'out' | 'net') => void;
  onConfirmServe: (effect?: string, direction?: string) => void;
  onCancelServe: () => void;
  onSelectWhereWinner: (option: WhereWinner) => void;
  onBack?: () => void;
  onCancel: () => void;
}

export function PointAnnotationBars({
  isDoubles = false,
  isSelectWinner, howEnded, whereWinner, hasFirstServeError, disabled = false, isProcessing = false,
  openServeAction, aceDetailsEnabled, dfDetailsEnabled, detailsDisabled,
  onAceDetailsToggle, onDfDetailsToggle,
  onSelectHowEnded, onSelectFault, onConfirmServe, onCancelServe,
  onSelectWhereWinner, onBack, onCancel,
}: PointAnnotationBarsProps) {
  const shouldShowWhereWinner = Boolean(howEnded && howEnded !== 'ACE' && howEnded !== 'SERVE_FAULT');
  const whereWinnerDisabled = disabled || !shouldShowWhereWinner;

  return (
    <div
      data-testid="point-annotation-bars"
      className="flex flex-col gap-1.5 flex-shrink-0 animate-[fadeInSlideUp_0.2s_ease-out]"
    >
      <HowPointEndedBar
        selected={howEnded}
        firstServeErrorRegistered={hasFirstServeError}
        disabled={disabled}
        isProcessing={isProcessing}
        activeFault={openServeAction === 'out' || openServeAction === 'net' ? openServeAction : null}
        aceDetailsEnabled={aceDetailsEnabled}
        dfDetailsEnabled={dfDetailsEnabled}
        detailsDisabled={detailsDisabled}
        onAceDetailsToggle={onAceDetailsToggle}
        onDfDetailsToggle={onDfDetailsToggle}
        onSelect={onSelectHowEnded}
        onSelectFault={onSelectFault}
      />

      {openServeAction && (
        <ServeInlineRow
          action={openServeAction} step={hasFirstServeError ? 'second' : 'first'} disabled={disabled}
          onConfirm={onConfirmServe} onCancel={onCancelServe}
        />
      )}

      <WhereWinnerBar
        selected={whereWinner}
        disabled={whereWinnerDisabled}
        howEnded={howEnded}
        isDoubles={isDoubles}
        onSelect={onSelectWhereWinner}
        onBack={onBack}
      />

      {howEnded && !openServeAction && (
        <PointAnnotationCancelRow isSelectWinner={isSelectWinner} onCancel={onCancel} />
      )}
    </div>
  );
}
