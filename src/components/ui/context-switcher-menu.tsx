'use client';

import type { SessionContextOption } from '@/lib/auth-client-login';

interface ContextSwitcherMenuProps {
  availableContexts: SessionContextOption[];
  activeContextId?: string | null;
  isCoach: boolean;
  hasParticular: boolean;
  isSwitching?: boolean;
  switchingTargetId?: string | null;
  onSwitch: (id: string) => void;
  onActivateParticular: () => void;
  fullWidth?: boolean;
}

export function ContextSwitcherMenu({
  availableContexts,
  activeContextId,
  isCoach,
  hasParticular,
  isSwitching = false,
  switchingTargetId = null,
  onSwitch,
  onActivateParticular,
  fullWidth = false,
}: ContextSwitcherMenuProps) {
  return (
    <div
      role="menu"
      aria-busy={isSwitching || undefined}
      className={`absolute ${fullWidth ? 'left-0 w-full' : 'right-0 w-64'} mt-2 rounded-xl shadow-2xl bg-telemetry-card border border-telemetry-border/20 py-1.5 z-50 text-xs`}
    >
      <div className="px-3 py-1.5 text-telemetry-text-muted font-semibold uppercase tracking-wider text-[10px] border-b border-telemetry-border/10">
        Alternar contexto
      </div>
      {availableContexts.map((ctx) => {
        const isSelected = ctx.id === activeContextId;
        const isTarget = switchingTargetId === ctx.id;
        return (
          <button
            key={ctx.id}
            role="menuitem"
            type="button"
            disabled={isSwitching}
            onClick={() => onSwitch(ctx.id)}
            className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-telemetry-blue/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer ${
              isSelected ? 'font-semibold text-telemetry-blue' : 'text-telemetry-text-primary'
            }`}
          >
            <div className="min-w-0 flex-1 pr-2">
              <p className="truncate">{isTarget ? 'Trocando...' : ctx.label}</p>
              <span className="text-[10px] text-telemetry-text-muted">
                {ctx.type === 'PARTICULAR' ? 'Particular' : ctx.type === 'RESPONSAVEL' ? 'Responsável / Família' : ctx.role}
              </span>
            </div>
            {isSelected && !isTarget && <span className="text-telemetry-blue">✓</span>}
          </button>
        );
      })}
      {isCoach && !hasParticular && (
        <div className="pt-1 mt-1 border-t border-telemetry-border/10">
          <button
            type="button"
            disabled={isSwitching}
            onClick={onActivateParticular}
            className="w-full text-left px-3 py-2 flex items-center gap-2 text-telemetry-blue hover:bg-telemetry-blue/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <span className="text-sm font-bold">+</span>
            <span>{switchingTargetId === 'PARTICULAR' ? 'Ativando...' : 'Ativar atendimento Particular'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

