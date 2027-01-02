'use client';

interface PiqueCourtHeaderProps {
  side: 'server' | 'receiver';
  serverName?: string;
  receiverName?: string;
  hint?: string;
  onClose: () => void;
}

/** Cabeçalho do modal de quique com ícone SVG monocromático, contexto do lado e botão fechar. */
export function PiqueCourtHeader({
  side,
  serverName,
  receiverName,
  hint,
  onClose,
}: PiqueCourtHeaderProps) {
  const roleLabel = side === 'receiver' ? 'recebedor' : 'sacador';
  const activeName = side === 'receiver' ? receiverName : serverName;
  const sideLabel = activeName ? `Quadra de ${activeName} (${roleLabel})` : `Lado: ${roleLabel}`;

  return (
    <>
      <button
        type="button"
        aria-label="Fechar"
        onClick={onClose}
        className="absolute top-3 right-3 h-7 w-7 rounded-lg border border-telemetry-border/10 bg-white/[0.06] hover:bg-white/15 text-telemetry-text-muted hover:text-telemetry-text-primary flex items-center justify-center text-sm font-bold transition-colors cursor-pointer"
      >
        ✕
      </button>
      <div className="text-center px-7">
        <h2 className="inline-flex items-center justify-center gap-1.5 text-sm font-bold text-telemetry-text-primary">
          <svg
            className="w-4 h-4 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 21s-6-5.33-6-10a6 6 0 1112 0c0 4.67-6 10-6 10zm0-7a3 3 0 100-6 3 3 0 000 6z"
            />
          </svg>
          <span>Quique</span>
        </h2>
        <p className="text-xs font-medium text-telemetry-text-primary/85 mt-0.5">
          {sideLabel}
        </p>
        {hint && (
          <p className="text-xs font-medium text-telemetry-text-muted mt-0.5 leading-snug">
            {hint}
          </p>
        )}
      </div>
    </>
  );
}
