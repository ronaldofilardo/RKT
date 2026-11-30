'use client';

import { HowPointEndedBar } from './HowPointEndedBar';
import { WhereWinnerBar } from './WhereWinnerBar';
import { ServeInlineRow, DoublesFormationRow } from './point-annotation-panels';
import { PointAnnotationCancelRow } from './point-annotation-cancel-row';
import type { DoublesFormation } from '@/core/scoring/types';
import type { HowPointEnded, WhereWinner } from './usePointAnnotationFlow';

export interface PointAnnotationBarsProps {
  isDoubles?: boolean;
  isDoublesFormation?: boolean;
  doublesFormation?: DoublesFormation | null;
  onSelectDoublesFormation?: (formation: DoublesFormation) => void;
  isSelectWinner: boolean;
  howEnded: HowPointEnded | null;
  whereWinner: WhereWinner | null;
  hasFirstServeError: boolean;
  disabled?: boolean;
  openServeAction?: 'ace' | 'out' | 'net' | null;
  aceDetailsEnabled?: boolean;
  dfDetailsEnabled?: boolean;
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
  isDoubles = false, isDoublesFormation = false, doublesFormation = null, onSelectDoublesFormation,
  isSelectWinner, howEnded, whereWinner, hasFirstServeError, disabled = false,
  openServeAction, aceDetailsEnabled, dfDetailsEnabled, onAceDetailsToggle, onDfDetailsToggle,
  onSelectHowEnded, onSelectFault, onConfirmServe, onCancelServe,
  onSelectWhereWinner, onBack, onCancel,
}: PointAnnotationBarsProps) {
  const shouldShowWhereWinner = howEnded && howEnded !== 'ACE' && howEnded !== 'SERVE_FAULT' && !isDoublesFormation;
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
        activeFault={openServeAction === 'out' || openServeAction === 'net' ? openServeAction : null}
        aceDetailsEnabled={aceDetailsEnabled}
        dfDetailsEnabled={dfDetailsEnabled}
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

      {isDoublesFormation && onSelectDoublesFormation && (
        <DoublesFormationRow
          doublesFormation={doublesFormation} whereWinner={whereWinner}
          onSelect={onSelectDoublesFormation} onCancel={onBack ?? onCancel}
        />
      )}

      {(!isDoubles || !isDoublesFormation) && (
        <WhereWinnerBar
          selected={whereWinner}
          disabled={whereWinnerDisabled}
          howEnded={howEnded}
          isDoubles={isDoubles}
          doublesFormation={doublesFormation}
          onSelect={onSelectWhereWinner}
          onBack={onBack}
        />
      )}

      {howEnded && !openServeAction && (
        <PointAnnotationCancelRow isSelectWinner={isSelectWinner} onCancel={onCancel} />
      )}
    </div>
  );
}
