'use client';

import { TennisBallIcon } from '@/components/ui/tennis-ball-icon';

interface PlayerCardRowProps {
  name: string;
  isServer: boolean;
  isReceiver: boolean;
  isPartner: boolean;
  onChangeServer?: () => void;
  canChangeServer?: boolean;
}

export function PlayerCardRow({ name, isServer, isReceiver, isPartner, onChangeServer, canChangeServer = true }: PlayerCardRowProps) {
  const sizeClass = isPartner ? 'text-xs sm:text-sm' : 'text-sm sm:text-lg';
  const colorClass = isPartner
    ? isServer
      ? 'text-telemetry-volt font-bold'
      : 'text-telemetry-text-muted'
    : `text-telemetry-text-primary ${isServer ? 'text-telemetry-volt font-bold' : ''}`;

  return (
    <div className="flex items-center gap-1 justify-center max-w-full min-w-0 px-0.5">
      <span
        className={`font-bold ${sizeClass} ${colorClass} truncate max-w-[85%]`}
      >
        {name}
      </span>
      {isServer && (
        <span
          className={`inline-flex items-center gap-1 flex-shrink-0 p-0.5 rounded ${
            canChangeServer
              ? // pointer-events-auto: o conteúdo do card ignora cliques para deixar a
                // camada de clique passar; o chip precisa reativá-los.
                'relative z-20 pointer-events-auto cursor-pointer hover:bg-telemetry-elevated/70 active:scale-95 transition-transform'
              : 'cursor-default'
          }`}
          aria-label={canChangeServer ? "Trocar sacador" : "Sacador atual"}
          title={canChangeServer ? "Toque para trocar sacador" : "Sacador atual"}
          role={canChangeServer ? "button" : undefined}
          tabIndex={canChangeServer ? 0 : undefined}
          onClick={
            canChangeServer
              ? (e) => {
                  e.stopPropagation();
                  onChangeServer?.();
                }
              : undefined
          }
          onKeyDown={
            canChangeServer
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.stopPropagation();
                    e.preventDefault();
                    onChangeServer?.();
                  }
                }
              : undefined
          }
        >
          <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-telemetry-volt animate-pulse shadow-[0_0_8px_rgba(204,255,0,0.6)] ring-1 ring-black/20" />
          <span role="img" aria-label="Sacador" className="inline-flex items-center justify-center text-telemetry-volt select-none leading-none"><TennisBallIcon className="w-3.5 h-3.5" /></span>
        </span>
      )}
      {isReceiver && (
        <span className="text-xs font-bold px-1 py-0.5 bg-telemetry-elevated/60 text-telemetry-text-muted rounded">
          REC
        </span>
      )}
    </div>
  );
}
