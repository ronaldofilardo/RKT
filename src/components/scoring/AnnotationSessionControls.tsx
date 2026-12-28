'use client';

interface AnnotationSessionControlsProps {
  sessionId: string;
  isActive: boolean;
  endorsedBy: string | null | undefined;
  onStart: () => void;
  onPause: () => void;
  onEnd: () => void;
}

export function AnnotationSessionControls({
  sessionId, isActive, endorsedBy, onStart, onPause, onEnd,
}: AnnotationSessionControlsProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
            isActive
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
              : 'bg-telemetry-alert/20 text-telemetry-alert border-telemetry-alert/30'
          }`}
        >
          {isActive ? '🔴 AO VIVO' : '⏸️ PAUSADA'}
        </span>
        {!isActive && (
          endorsedBy ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-300">
              ✅ Endossada por {endorsedBy}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-telemetry-alert/15 text-telemetry-alert border border-telemetry-alert/30">
              ⏳ Aguardando endosso
            </span>
          )
        )}
        <span className="text-xs text-telemetry-text-muted">Sessão: {sessionId.slice(0, 8)}...</span>
      </div>
      <div className="flex items-center gap-2">
        {isActive ? (
          <button onClick={onPause} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-telemetry-alert/15 text-telemetry-alert hover:bg-telemetry-alert/25 transition-colors">
            Pausar
          </button>
        ) : (
          <button onClick={onStart} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-telemetry-blue/15 text-telemetry-blue-light hover:bg-telemetry-blue/25 transition-colors">
            Retomar
          </button>
        )}
        <button onClick={onEnd} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/5 text-telemetry-text-muted hover:bg-telemetry-elevated transition-colors">
          Encerrar
        </button>
      </div>
    </div>
  );
}
