'use client';

import type { SessionContextOption } from '@/lib/auth-client-login';
import { ContextSwitcherMenu } from './context-switcher-menu';
import { useContextSwitcher } from './use-context-switcher';

interface ContextSwitcherProps {
  activeContextId?: string | null;
  availableContexts?: SessionContextOption[];
  onContextSwitched?: () => void;
  fullWidth?: boolean;
}

export function ContextSwitcher({
  activeContextId,
  availableContexts = [],
  onContextSwitched,
  fullWidth = false,
}: ContextSwitcherProps) {
  const { isOpen, setIsOpen, isSwitching, switchingTargetId, handleSwitch, handleActivateParticular } =
    useContextSwitcher({ activeContextId, onContextSwitched });

  const hasParticular = availableContexts.some((c) => c.type === 'PARTICULAR');
  const isCoach = availableContexts.some((c) => c.role === 'TREINADOR');

  if (availableContexts.length === 0) return null;
  if (availableContexts.length === 1 && (!isCoach || hasParticular)) return null;

  const current = availableContexts.find((c) => c.id === activeContextId || c.ctId === activeContextId) || availableContexts[0];

  return (
    <div className={fullWidth ? 'relative block w-full text-left' : 'relative inline-block text-left'}>
      <button
        type="button"
        disabled={isSwitching}
        aria-busy={isSwitching || undefined}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Trocar clube ou contexto"
        className={`${fullWidth ? 'w-full justify-between py-2 min-h-[44px] ' : 'py-1 min-h-[40px] sm:min-h-[32px] '}flex items-center gap-2 px-3 rounded-lg text-xs font-medium border border-telemetry-border/20 bg-telemetry-elevated text-telemetry-text-primary hover:border-telemetry-blue/40 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-telemetry-volt shrink-0" />
          <span className={`${fullWidth ? '' : 'max-w-[100px] sm:max-w-[130px] '}truncate`}>{current?.label ?? 'Contexto'}</span>
        </span>
        <svg className="w-3.5 h-3.5 text-telemetry-text-muted shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <ContextSwitcherMenu
          availableContexts={availableContexts}
          activeContextId={activeContextId}
          isCoach={isCoach}
          hasParticular={hasParticular}
          isSwitching={isSwitching}
          switchingTargetId={switchingTargetId}
          onSwitch={handleSwitch}
          onActivateParticular={handleActivateParticular}
          fullWidth={fullWidth}
        />
      )}
    </div>
  );
}
