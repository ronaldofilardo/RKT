import type { ServeAction } from '@/components/scoring/serve-inline.types';
import type { CourtZone } from '@/core/scoring/rally.types';
import type { ScoringPageEffects, ScoringPageState } from './use-scoring-page-chrome';
import type { ServeMatchPointPending } from './use-serve-match-point-confirm';

export function dispatchServeAction(params: {
  action: ServeAction;
  courtZone?: CourtZone;
  state: ScoringPageState;
  handlers: ScoringPageEffects;
  step: 'first' | 'second';
  disabled: boolean;
  openAction: ServeAction | null;
  openRefCurrent: ServeAction | null;
  aceDetails: boolean;
  dfDetails: boolean;
  close: () => void;
  setOpenAction: (next: ServeAction | null) => void;
  requestConfirm: (next: ServeMatchPointPending) => boolean;
}): void {
  const {
    action, courtZone, state, handlers, step, disabled,
    openAction, openRefCurrent, aceDetails, dfDetails, close, setOpenAction, requestConfirm,
  } = params;
  if (state.setupLoading) return;
  if (!state.match?.initialServerId || state.match?.state === 'SCHEDULED') {
    state.open('setup');
    return;
  }
  if (disabled) return;
  if (openAction === action) return close();

  if (action === 'ace') {
    if (aceDetails) {
      if (openRefCurrent === 'out' || openRefCurrent === 'net') {
        handlers.dismissServeErrorDetails();
      }
      setOpenAction('ace');
      return;
    }
    close();
    if (requestConfirm({ kind: 'ace', mode: 'direct', courtZone })) return;
    handlers.recordAceDirectly(courtZone);
    return;
  }

  if (!dfDetails) {
    close();
    if (requestConfirm({ kind: 'double-fault', mode: 'direct', errorType: action, courtZone })) return;
    handlers.recordDirectServeError(action, step, courtZone);
  } else {
    setOpenAction(action);
    handlers.startServeErrorDetails(action, step);
  }
}
