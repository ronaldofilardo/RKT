import type { AssignableGuardianCandidate } from '@/app/api/gestor/matches/[id]/assign/match-assign-guardians.logic';

interface GuardianListProps {
  guardians: AssignableGuardianCandidate[];
  selectedCoachIds: string[];
  onToggleCoach: (userId: string) => void;
}

export function IndicarAnotadorGuardianList({
  guardians,
  selectedCoachIds,
  onToggleCoach,
}: GuardianListProps) {
  if (guardians.length === 0) return null;

  return (
    <div className="space-y-2">
      <span className="text-xs font-semibold text-telemetry-text-muted block">
        Responsáveis dos atletas
      </span>
      <div className="max-h-44 overflow-y-auto space-y-1.5 p-1 rounded-lg border border-telemetry-border/10 bg-telemetry-elevated/40">
        {guardians.map((g) => {
          const isChecked = selectedCoachIds.includes(g.userId);
          const disabled = !g.eligible;
          return (
            <label
              key={g.userId}
              htmlFor={`guardian-${g.userId}`}
              className={`flex items-center gap-2.5 p-2 rounded-lg transition-colors text-sm border ${
                disabled
                  ? 'opacity-60 cursor-not-allowed border-transparent text-telemetry-text-muted'
                  : isChecked
                    ? 'cursor-pointer bg-telemetry-blue/15 border-telemetry-blue-light/30 text-telemetry-text-primary'
                    : 'cursor-pointer border-transparent hover:bg-telemetry-elevated/50 text-telemetry-text-muted'
              }`}
            >
              <input
                id={`guardian-${g.userId}`}
                type="checkbox"
                checked={isChecked}
                disabled={disabled}
                onChange={() => onToggleCoach(g.userId)}
                className="w-4 h-4 rounded border-telemetry-border/20 bg-telemetry-card text-telemetry-blue focus:ring-0 cursor-pointer disabled:cursor-not-allowed"
              />
              <span className="flex-1 min-w-0">
                <span className="font-medium text-telemetry-text-primary block truncate">{g.name}</span>
                <span className="text-xs text-telemetry-text-muted block truncate">Responsável de {g.playerName}</span>
              </span>
              {disabled && (
                <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-telemetry-alert/15 text-telemetry-alert-light border border-telemetry-alert/30 whitespace-nowrap">
                  Conta básica
                </span>
              )}
              {!disabled && selectedCoachIds[0] === g.userId && (
                <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-telemetry-volt/15 text-telemetry-volt border border-telemetry-volt/30 whitespace-nowrap">
                  Principal
                </span>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}
